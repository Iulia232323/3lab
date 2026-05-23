const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.handler = async (event) => {
  // Обробка CORS (щоб фронтенд міг робити запити)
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

    if (!username || !password) {
      return { 
        statusCode: 400, 
        body: JSON.stringify({ error: "Будь ласка, вкажіть username та password" }) 
      };
    }

    // Хешуємо пароль (пароль перетвориться на безпечний довгий набір символів)
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Імітація збереження в базу даних. Виведемо в консоль сервера, щоб побачити результат
    console.log(`[БАЗА ДАНИХ] Користувача ${username} зареєстровано. Хеш пароля: ${passwordHash}`);

    // Генеруємо JWT токен, щоб користувач одразу був авторизований
    const secretKey = process.env.JWT_SECRET || "default_local_secret";
    const token = jwt.sign({ username }, secretKey, { expiresIn: "1h" });

    return {
      statusCode: 201,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message: "Користувача успішно створено", token }),
    };

  } catch (error) {
    return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
  }
};