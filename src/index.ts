import express from "express";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { ContentModel, LinkModel, UserModel } from "./db.js";
import { UserMiddleware } from "./middleware.js";
import { random } from "./utils.js";
const JWT_PASSWORD = "123123";


const app = express();
app.use(express.json());

app.post("/api/v1/signup", async (req, res) => {
    //zod validation and hash password 
    const username = req.body.username;
    const password = req.body.password;
   
    //risky statements put in try catch 
    try{
        await UserModel.create({
            username:username,
            password:password
        })
        res.json({
            message : "user signed up"
        })
    } catch(e) {
        res.status(411).json({
            "message": "user aldready exist"
        })
    }

})

app.post("/api/v1/signin", async (req, res) => {
    const username =  req.body.username;
    const password = req.body.password;
    const existingUser = await UserModel.findOne({
        username,
        password
    })
    if (existingUser) {
            const token = jwt.sign({
                id: existingUser._id
            }, JWT_PASSWORD)
            res.json({
                token 
            })

    } else {
        res.json({
            "message":"incoorect credentials "
        })
    }

})

app.post("/api/v1/content",UserMiddleware, async (req, res) => {
    const link = req.body.link;
    //i remove type and put title 
    const title = req.body.title
    await ContentModel.create({
        link,
        title,
        //@ts-ignore
        userId: req.userId,
        tags: []
    })
    return res.json({
        message: "content added"
    })


})

app.get("/api/v1/content", UserMiddleware, async (req, res) => {
    //@ts-ignore
    const userID = req.userId;
    const content = await ContentModel.find({
        userId: userID
    }).populate("userId","username")
    res.json({
        content
    })


})

app.delete("/api/v1/content", UserMiddleware, async (req, res) => {
    const contentId = req.body.contentId;

    await ContentModel.deleteMany({
        contentId,
        //@ts-ignore
        userId: req.userId
    })
    res.json({
        message: "Deleted"
    })

})

app.post("/api/v1/brain/share", UserMiddleware, async (req, res) => {
    const share = req.body.share;
    //if same person send req twice,then some bad things will happen so search about this thing
    if (share){
        //-----
        const existingLink = await LinkModel.findOne({
            //@ts-ignore
            userId: req.userId
        });

        if (existingLink) {
            res.json({
                hash: existingLink.hash
            })
            return;
        }
        //-----

        const hash = random(10);
        await LinkModel.create({
            // @ts-ignore
            userId: req.userId,
            hash: hash
        })
        res.json({
            message : "/share/" + hash
        })
    } else {
        await LinkModel.deleteOne({
            // @ts-ignore
            userId: req.userId,
        });
        res.json({
            message: "removed link"
        })
    }
    
 
})

app.get("/api/v1/brain/:shareLink", async (req, res) => {
    const hash = req.params.shareLink;
    const link = await LinkModel.findOne({
        hash
        // or hash : hash
    })
    if (!link) {
        res.status(441).json({
            message: "soory incoorect input(user do not want to share its second brain,removed the shareable link"
        })
        return; //this is called early return in java(put this below code in else also)
    }
    // userid mil gyi abh us userid ka brain nikalna hain
    //yeh else main likh lo ya nhi mrzi becoze early return
    const content = await ContentModel.find({
        userId: link.userId
    })
    const user = await UserModel.findOne({
        _id: link.userId
    })
    if (!user){
        res.status(441).json({
            message: "user not found,error should ideally not happen"
        })
        return;

    }
    res.json({
        username: user.username,
        content: content

    })

})

app.listen(3000);