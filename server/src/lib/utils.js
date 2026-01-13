import jwt from "jsonwebtoken"
import CryptoJS from "crypto-js";

export const generateToken = (userId, res) => {
    const token = jwt.sign({ userId: userId.toString() }, process.env.JWT_SECRET, { expiresIn: '5d' })

    res.cookie("jwt", token,
        {
            maxAge: 7 * 24 * 60 * 60 * 1000,
            httpOnly: true,
            sameSite: process.env.NODE_ENV === "development" ? "lax" : "none",
            secure: process.env.NODE_ENV !== "development",
            domain: undefined
        }
    );

    return token;
}


export const encryptMessage = (text) => {
  if (!text || typeof text !== "string") return text;
  return CryptoJS.AES.encrypt(text, process.env.MESSAGE_SECRET).toString();
};

export const decryptMessage = (cipherText) => {
  try {
    if (!cipherText || !process.env.MESSAGE_SECRET) return cipherText;

    const bytes = CryptoJS.AES.decrypt(cipherText, process.env.MESSAGE_SECRET);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);

    return decrypted || cipherText; // fallback for old messages
  } catch {
    return cipherText;
  }
};