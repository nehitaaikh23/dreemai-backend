import OpenAI from "openai";
import sql from "../configs/db.js";
import { clerkClient } from "@clerk/express";
import axios from "axios";
import { GoogleGenAI } from "@google/genai";
import {v2 as cloudinary} from "cloudinary";
import fs from "fs";
import { PDFParse } from 'pdf-parse'
import dotenv from 'dotenv';


dotenv.config();

const ai = new OpenAI({
    apiKey: process.env.GEMINI_API_KEY,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
});

const imageAI = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
})

const leonardoAPIKEY = process.env.LEONARDO_API_KEY;

export const generateArticle = async (req, res) => {
    try {
        const { userId } = await req.auth();
        const { prompt, length } = req.body;
        const plan = req.plan;
        const free_usage = req.free_usage;
        console.log("backend is connecting")

        if (plan !== 'premium' && free_usage >= 10){
            return res.json({success: false, message: "Free usage limit reached. Please upgrade to premium."})
        }

        const response = await ai.chat.completions.create({
            model: "gemini-3-flash-preview",
            messages: [
            {
                role: "user",
                content: prompt,
            },
            ],
            temperature: 0.7,
            max_tokens: length * 2, // Approximate token count for the desired word length
        });

        const content = response.choices[0].message.content;

        await sql`INSERT INTO creations (user_id, prompt, content, type)
        VALUES (${userId}, ${prompt}, ${content}, 'article')`

        if (plan !== 'premium'){
            await clerkClient.users.updateUserMetadata(userId, {
                privateMetadata: {
                    free_usage: free_usage++,
                }
            })
        }

        res.json({success: true, message: content})

    } catch (error) {
        console.log(error.message);
        res.json({success: false, error:error.message})
    }
}

export const generateBlogTitle = async (req, res) => {
    try {
        const { userId } = await req.auth();
        const { prompt, category } = req.body;
        const plan = req.plan;
        const free_usage = req.free_usage;

        if (plan !== 'premium' && free_usage >= 10){
            return res.json({success: false, message: "Free usage limit reached. Please upgrade to premium."})
        }

        const response = await ai.chat.completions.create({
            model: "gemini-3-flash-preview",
            messages: [{
                role: "developer",
                content: `It should be relevant to the ${category} industry`
            },

            {
                role: "user",
                content: prompt,
            },
            ],
            temperature: 0.7,
        });

        const content = response.choices[0].message.content;

        await sql`INSERT INTO creations (user_id, prompt, content, type)
        VALUES (${userId}, ${prompt}, ${content}, 'blog-title')`

        if (plan !== 'premium'){
            await clerkClient.users.updateUserMetadata(userId, {
                privateMetadata: {
                    free_usage: free_usage++,
                }
            })
        }

        res.json({success: true, message: content})

    } catch (error) {
        console.log(error.message);
        res.json({success: false, error:error.message})
    }
}

export const generateImage = async (req, res) => {
    try {
        const { userId } = await req.auth();
        const { prompt, publish } = req.body;
        const plan = req.plan;


        if (plan !== 'premium'){
            return res.json({success: false, message: "Please upgrade to premium."})
        }
    
        const formData = new FormData();
        formData.append("prompt", prompt)
        formData.append("publish", publish)

    try {
    // 1. Generate image from Gemini
    const response = await imageAI.models.generateContent({
      model: "gemini-3.1-flash-image-preview",
      contents: `${prompt}`,
    });

    const parts = response.candidates[0].content.parts;

    let imageUrls = [];

    for (const part of parts) {
      if (part.inlineData) {
        const imageData = part.inlineData.data;

        // Convert base64 → buffer
        const buffer = Buffer.from(imageData, "base64");

        const uploadRes = await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: "dreemai" },
            (error, result) => {
              if (error) reject(error);
              else resolve(result);
            }
          );

          stream.end(buffer);
        });

        // 4. Save URL
        imageUrls.push(uploadRes.secure_url);
      }
    }

    } catch (error) {
        if (error.status === 429){
            return res.json({success: false, error: "The API has exceeded its quota. Will be back soon!"})
        }
    console.error(error);
    res.status(500).json({ error: "Image generation failed" });
    }


    await sql`INSERT INTO creations (user_id, prompt, content, type, publish)
    VALUES (${userId}, ${prompt}, ${imageUrls[0]}, 'image', ${publish ?? false})`

    res.json({success: true, message: imageUrls[0]})

    } catch (error) {
        console.log(error.message);
        res.json({success: false, error:error.message})
    }
}

export const removeBackground = async (req, res) => {
    try {
        const { userId } = await req.auth();
        const image = req.file;
        const plan = req.plan;


        if (plan !== 'premium'){
            return res.json({success: false, message: "Please upgrade to premium."})
        }
    

    const {secure_url} = await cloudinary.uploader.upload(image.path, {
        transformation: [{
            effect: "background_removal",
            background_removal: "remove_the_background"

            }
        ]
    })


    await sql`INSERT INTO creations (user_id, prompt, content, type)
    VALUES (${userId}, 'Remove Background', ${secure_url}, 'image')`

    res.json({success: true, message: secure_url})

    } catch (error) {
        console.log(error.message);
        res.json({success: false, error:error.message})
    }
}

export const removeObject = async (req, res) => {
    try {
        const { userId } = await req.auth();
        const {object} = req.body;
        const image = req.file;
        const plan = req.plan;


        if (plan !== 'premium'){
            return res.json({success: false, message: "Please upgrade to premium."})
        }
    

    const {public_id} = await cloudinary.uploader.upload(image.path)

    const imageURL = cloudinary.url(public_id, {
        transformation: [{
            effect: `gen_remove:${object}`,
        }],
        resource_type: "image",

    })


    await sql`INSERT INTO creations (user_id, prompt, content, type)
    VALUES (${userId}, ${`Remove ${object}`}, ${imageURL}, 'image')`

    res.json({success: true, message: imageURL})

    } catch (error) {
        console.log(error.message);
        res.json({success: false, error:error.message})
    }
}

export const resumeReview = async (req, res) => {
    try {
        const { userId } = await req.auth();
        const resume = req.file;
        const plan = req.plan;


        if (plan !== 'premium'){
            return res.json({success: false, message: "Please upgrade to premium."})
        }
    
        if (resume.size > 5 * 1024 * 1024){
            return res.json({success: false, message: "File size exceeds 5MB limit."})
        }

        const dataBuffer = fs.readFileSync(resume.path)
        const uint8Array = new Uint8Array(dataBuffer);

        const parser = new PDFParse(uint8Array)

        const pdfData = await parser.getText();

        const prompt = `Review the following resume and provide constructive feedback on its strength
        and weaknesses, and areas for improvement. Also suggest soft and hard skills that are vital
        for the candidate's desired job role. Here is the resume: \n\n${pdfData.text}`

        const response = await ai.chat.completions.create({
            model: "gemini-3-flash-preview",
            messages: [
            {
                role: "user",
                content: prompt,
            },
            ],
            temperature: 0.7,
            max_tokens: 1000,
        });

        const content = response.choices[0].message.content;




    await sql`INSERT INTO creations (user_id, prompt, content, type)
    VALUES (${userId}, 'Review the uploaded resume', ${content}, 'resume-review')`

    res.json({success: true, message: content})

    } catch (error) {
        console.log(error.message);
        res.json({success: false, error:error.message})
    }
}