const jwt = require("jsonwebtoken");

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
      body: "",
    };
  }

  // Отримуємо токен із заголовка Authorization (формат: "Bearer <токен>")
  const authHeader = event.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return { 
      statusCode: 401, 
      body: JSON.stringify({ error: "Доступ заборонено: Токен відсутній" }) 
    };
  }

  const secretKey = process.env.JWT_SECRET || "default_local_secret";

  try {
    // Верифікація токена за допомогою секретного ключа
    const decoded = jwt.verify(token, secretKey);

    // Якщо токен правильний, повертаємо успішну відповідь
    return {
      statusCode: 200,
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ 
        message: "Доступ дозволено! Ви всередині захищеної зони.", 
        user: decoded.username 
      }),
    };

  } catch (error) {
    // Якщо токен підроблений або закінчився його термін дії
    return { 
      statusCode: 403, 
      body: JSON.stringify({ error: "Доступ заборонено: Невалідний токен" }) 
    };
  }
};