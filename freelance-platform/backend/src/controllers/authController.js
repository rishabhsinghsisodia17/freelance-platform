const { OAuth2Client } = require("google-auth-library");
const jwt = require("jsonwebtoken");

const pool = require("../config/db");

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const googleLogin = async (req, res) => {

  try {

    const { token } = req.body;

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    // CHECK IF USER EXISTS
    const [rows] = await pool.query(
  "SELECT * FROM Users WHERE Email = ?",
  [payload.email]
    );

    // INSERT USER IF NOT EXISTS
    if (rows.length === 0) {

await pool.query(
  "INSERT INTO Users (Name, Email, GoogleID, ProfileImage) VALUES (?, ?, ?, ?)",
  [payload.name, payload.email, payload.sub, payload.picture]
);

    }

    // CREATE JWT TOKEN
    const user = {
      email: payload.email,
      name: payload.name,
      picture: payload.picture,
    };

    const jwtToken = jwt.sign(user, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.json({
      success: true,
      token: jwtToken,
      user,
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Authentication failed",
    });

  }

};

module.exports = {
  googleLogin,
};