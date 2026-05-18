import sql from "../configs/db.js";

export const getUserPlan = async (req,res) => {
    try {
        const {userId, has} = await req.auth();
        const hasPremiumPlan = await has({plan: 'premium'})
        res.json({success: true, plan: hasPremiumPlan ? 'Premium' : 'Free'})
    } catch (error) {
        res.json({success: false, error: error.message})
    }
}


export const getUserCreations = async (req, res) => {
    try {
        const { userId } = req.auth();

        await sql`SELECT * FROM creations WHERE user_id = ${userId} ORDER BY created_at DESC`.then(result => {
            if (result.length === 0){
                return res.json({success: true, creations: []})
            }
            res.json({success: true, creations: result})
        });

    } catch (error) {
        res.json({success: false, error:error.message});
    }
}

export const getPublishCreations = async (req, res) => {
    try {
        await sql`SELECT * FROM creations WHERE publish = true ORDER BY created_at DESC`.then(result => {
            res.json({success: true, creations: result})
        });

    } catch (error) {
        res.json({success: false, error:error.message});
    }
}

export const toggleLikeCreations = async (req, res) => {

    try {

        const {userId} = req.auth();
        const {id} = req.body;

        const [creation] = await sql`SELECT * FROM creations WHERE id = ${id}`

        if (!creation) {
            return res.json({success: false, message: "Creation not found"})
        }

        const currentLikes = creation.likes;
        const userIdStr = userId.toString();
        let updatedLikes;
        let message;

        if (currentLikes.includes(userIdStr)) {
            updatedLikes = currentLikes.filter(id => id !== userIdStr);
            message = "Like removed"
        } else {
            updatedLikes = [...currentLikes, userIdStr];
            message = "Like added"
        }   

        const formattedArray = `{${updatedLikes.join(",")}}`

        await sql`UPDATE creations SET likes = ${formattedArray}::text[] WHERE id = ${id}`  
        
        res.json({success: true, message})
        

    } catch (error) {
        res.json({success: false, error:error.message});
    }
}

