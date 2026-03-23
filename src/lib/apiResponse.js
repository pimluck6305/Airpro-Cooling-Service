export const successResponse = (data, message = 'Success', statusCode = 200) => {
  return {
    success: true,
    message,
    data,
    statusCode,
  };
};

export const errorResponse = (message = 'Error', statusCode = 500, error = null) => {
  return {
    success: false,
    message,
    error,
    statusCode,
  };
};
