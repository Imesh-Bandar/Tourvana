// Mailtrap configuration

// Mailtrap configuration
import { MailtrapClient } from "mailtrap";
import dotenv from "dotenv";
dotenv.config();

// =========================|| Mailtrap Configuration ||========================= //
const TOKEN = process.env.MAILTRAP_API_TOKEN || "01239dcd40bed9bc3b2727cb05a64185";
const ENDPOINT = process.env.MAILTRAP_ENDPOINT || "https://send.api.mailtrap.io/";

// Initialize Mailtrap client with the provided token and endpoint
export const MailTrapClient = new MailtrapClient({
    endpoint: ENDPOINT,
    token: TOKEN,
});

export const sender = {
    email: "hello@demomailtrap.co",
    name: "touvana.com",
};
const recipients = [

  "itpmailsliit01@gmail.com",

];

 
 