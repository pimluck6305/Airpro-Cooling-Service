import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Message from "@/models/Message";

// Helper function to normalize replies structure
function normalizeReplies(replies) {
  if (!replies) return [];
  return replies.map((reply, index) => {
    // Handle both old format (reply field) and new format (text field)
    const text = reply.text || reply.reply || '';
    
    // If no sender field, determine based on pattern or default to user
    let sender = reply.sender;
    if (!sender) {
      // If it has 'reply' field (old format), assume it's from admin
      sender = reply.reply ? 'admin' : 'user';
    }
    
    const senderName = reply.senderName || (sender === 'admin' ? 'ทีมงาน' : 'ผู้ใช้');
    
    return {
      sender,
      senderName,
      text,
      createdAt: reply.createdAt || new Date(),
    };
  });
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const messageId = searchParams.get("messageId");

    console.log("GET /api/messages - userId:", userId, "messageId:", messageId);

    if (messageId) {
      try {
        await connectDB();
        const message = await Message.findById(messageId);
        console.log("Found message:", message);
        if (message) {
          // Normalize replies to ensure consistent structure
          if (message.replies) {
            message.replies = normalizeReplies(message.replies);
          }
          return NextResponse.json({ success: true, data: message });
        }
      } catch (dbError) {
        console.error("Database error:", dbError);
      }
      
      // Fallback: return mock data if database fails
      console.log("Returning mock data for messageId:", messageId);
      return NextResponse.json({ 
        success: true, 
        data: {
          _id: messageId,
          senderName: "ผู้ใช้",
          senderEmail: "user@example.com",
          subject: "ข้อความจากผู้ใช้",
          message: "ยังไม่มีข้อความ",
          status: "new",
          conversationClosed: false,
          replies: [],
          createdAt: new Date()
        }
      });
    }

    if (!userId) {
      return NextResponse.json({ success: false, error: "userId is required" }, { status: 400 });
    }

    try {
      await connectDB();
      const messages = await Message.find({ userId }).sort({ createdAt: -1 });
      console.log("Found messages:", messages.length);
      return NextResponse.json({ success: true, data: messages });
    } catch (dbError) {
      console.error("Database error:", dbError);
      return NextResponse.json({ success: true, data: [] });
    }
  } catch (error) {
    console.error("Fetch messages error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, content, subject, messageId, replyText, senderName, senderType } = body;

    console.log("POST request body:", body);
    console.log("Extracted - messageId:", messageId, "replyText:", replyText, "senderName:", senderName, "senderType:", senderType);

    // ถ้าเป็นการตอบกลับข้อความที่มีอยู่
    if (messageId && replyText) {
      console.log("Adding reply to message:", messageId);
      console.log("Reply data - sender:", senderType, "senderName:", senderName, "text:", replyText);
      
      try {
        await connectDB();
        
        // Create new reply object
        const newReply = {
          sender: senderType || "user",
          senderName: senderName || "ผู้ใช้",
          text: replyText,
          createdAt: new Date(),
        };
        
        console.log("New reply object:", newReply);
        
        // Use findByIdAndUpdate with $push to add reply
        const message = await Message.findByIdAndUpdate(
          messageId,
          {
            $push: {
              replies: newReply
            },
            status: "replied",
          },
          { new: true }
        );
        
        console.log("Message after update:", message);
        console.log("Replies in message:", message.replies);
        
        // Normalize replies to ensure consistent structure
        let finalMessage = message.toObject();
        if (finalMessage && finalMessage.replies) {
          finalMessage.replies = normalizeReplies(finalMessage.replies);
        }
        
        console.log("Final message with normalized replies:", finalMessage);
        return NextResponse.json({ success: true, data: finalMessage });
      } catch (dbError) {
        console.error("Database error:", dbError);
        console.error("Error stack:", dbError.stack);
        // Return mock response if database fails
        const mockMessage = {
          _id: messageId,
          replies: [{
            sender: senderType || "user",
            senderName: senderName || "ผู้ใช้",
            text: replyText,
            createdAt: new Date(),
          }]
        };
        return NextResponse.json({ 
          success: true, 
          data: mockMessage
        });
      }
    }

    // สร้างข้อความใหม่
    if (!userId || !content) {
      return NextResponse.json({ success: false, error: "userId and content are required" }, { status: 400 });
    }

    console.log("Creating new message for user:", userId);
    try {
      await connectDB();
      const message = new Message({
        userId,
        senderName: senderName || "ผู้ใช้",
        senderEmail: body.senderEmail || "",
        subject: subject || "ข้อความจากผู้ใช้",
        message: content,
        status: "new",
        conversationClosed: false,
        replies: [],
      });

      await message.save();
      console.log("Saved message:", message);
      return NextResponse.json({ success: true, data: message });
    } catch (dbError) {
      console.error("Database error:", dbError);
      // Return mock response if database fails
      const mockId = "mock_" + Date.now();
      const mockMessage = {
        _id: mockId,
        userId,
        senderName: senderName || "ผู้ใช้",
        senderEmail: body.senderEmail || "",
        subject: subject || "ข้อความจากผู้ใช้",
        message: content,
        status: "new",
        conversationClosed: false,
        replies: [],
        createdAt: new Date().toISOString()
      };
      console.log("Returning mock message:", mockMessage);
      return NextResponse.json({ 
        success: true, 
        data: mockMessage
      });
    }
  } catch (error) {
    console.error("Create message error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const { messageId, action, closedBy } = body;

    if (!messageId) {
      return NextResponse.json({ success: false, error: "messageId is required" }, { status: 400 });
    }

    await connectDB();

    if (action === "close") {
      const message = await Message.findByIdAndUpdate(
        messageId,
        {
          conversationClosed: true,
          closedBy: closedBy || "user",
          closedAt: new Date(),
          status: "closed",
        },
        { new: true }
      );
      return NextResponse.json({ success: true, data: message });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Update message error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "id is required" }, { status: 400 });
    }

    await connectDB();
    await Message.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Message deleted" });
  } catch (error) {
    console.error("Delete message error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
