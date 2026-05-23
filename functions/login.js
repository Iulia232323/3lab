const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
      body: "",
    };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { username, password } = JSON.parse(event.body);

    // Прописуємо очікувані дані прямо тут для точної перевірки
    const expectedUsername = "hello-user";
    const expectedPassword = "password1234";

    // Хешуємо наш правильний пароль
    const mockHashFromDB = await bcrypt.hash(expectedPassword, 10);

    // 1. Перевіряємо логін
    if (username !== expectedUsername) {
      return { statusCode: 401, body: JSON.stringify({ error: "Невірний логін" }) };
    }

    // 2. Перевіряємо пароль через bcrypt
    const isPasswordValid = await bcrypt.compare(password, mockHashFromDB);

    if (!isPasswordValid) {
      return { statusCode: 401, body: JSON.stringify({ error: "Невірний пароль" }) };
    }

    // 3. Якщо все супер — створюємо токен
    const secretKey = "super-secret-key-12345";
    const token = jwt.sign({ username }, secretKey, { expiresIn: "1h" });

    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ token }),
    };


  } catch (error) {
    return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
  }
};