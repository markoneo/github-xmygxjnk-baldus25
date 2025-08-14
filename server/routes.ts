import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertContactMessageSchema } from "@shared/schema";
import { z } from "zod";
import { sendContactEmail, sendAutoReply } from "./email";

export async function registerRoutes(app: Express): Promise<Server> {
  // Contact form submission
  app.post("/api/contact", async (req, res) => {
    try {
      const validatedData = insertContactMessageSchema.parse(req.body);
      const message = await storage.createContactMessage(validatedData);
      
      // Send email notification to info@baldus.si
      const emailResult = await sendContactEmail(message);
      
      // Send auto-reply to customer
      const autoReplyResult = await sendAutoReply(message);
      
      console.log("New contact message received:", message);
      console.log("Email notification result:", emailResult);
      console.log("Auto-reply result:", autoReplyResult);
      
      res.json({ success: true, message: "Sporočilo je bilo uspešno poslano." });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          success: false, 
          message: "Napaka pri validaciji podatkov.", 
          errors: error.errors 
        });
      } else {
        res.status(500).json({ 
          success: false, 
          message: "Prišlo je do napake pri pošiljanju sporočila." 
        });
      }
    }
  });

  // Get contact messages (for admin purposes)
  app.get("/api/contact-messages", async (req, res) => {
    try {
      const messages = await storage.getContactMessages();
      res.json(messages);
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        message: "Napaka pri pridobivanju sporočil." 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
