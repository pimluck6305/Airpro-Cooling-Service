import connectDB from './mongodb';

// Wrapper function to maintain compatibility with existing code
export const db = {
  query: async (sql, params = []) => {
    // This is a placeholder - existing code uses MySQL syntax
    // For MongoDB migration, update individual route files
    throw new Error('Use MongoDB models directly instead of db.query()');
  }
};

export default connectDB;
