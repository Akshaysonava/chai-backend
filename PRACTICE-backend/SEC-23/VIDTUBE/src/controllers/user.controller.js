import {asyncHandler} from "../utils/async-handler.js"
import {ApiError} from "../utils/ApiError.js"
import { User } from "../models/user.models.js"
import { uploadOnCoudinary } from "../utils/cloudinary.js"
import { ApiResponse } from "../utils/ApiResponse.js"
 
const registerUser = asyncHandler( async (req, res,) => {
    const {fullname, username, email, password} = req.body

    // validation 
    if(
        [fullname, username, email, password].some((field) => field?.trim() === "")
    ){
        throw new ApiError(400, "All Fields are required")
    }

    const existedUser = await User.findOne({
        $or : [{username}, {email}]
    })
    
    if(existedUser) {
        throw new ApiError(400, "User with email or useranme already exists ")
    }
    
    console.warn(req.files);
    
    const avatarLocalPath = req.files?.avatar?.[0]?.path
    const coverIamgeLocalPath = req.files?.coverIamge?.[0]?.path

    if(!avatarLocalPath){
        throw new ApiError(400, "Avatar file is missing ")
    }

    // const avatar = await uploadOnCoudinary(avatarLocalPath)
    // let coverIamge =  ""
    // if(coverIamgeLocalPath){
    //     coverIamge = await uploadOnCoudinary(coverIamge)
    // } 

    let avatar;
    try {
        avatar = await uploadOnCoudinary(avatarLocalPath)
        console.log("Uploaded avatar", avatar);  
    } catch (error) {
        console.log("Error uploading avatar ", error);
        throw new ApiError(500, "Failed to upload avaatar")        
    }

     let coverIamge;
    try {
        coverIamge = await uploadOnCoudinary(coverIamgeLocalPath)
        console.log("Uploaded coverImage ", coverIamge);  
    } catch (error) {
        console.log("Error uploading coverImage ", error);
        throw new ApiError(500, "Failed to upload coverImage ")        
    }

    const user = await User.create({
        fullname,
        avatar:  avatar.url,
        coverIamge: coverIamge?.url || "",
        email, 
        password, 
        username:  username.toLowerCase()
    })

    const createduser = await  User.findById(user._id).select("-password -refreshToken")

    if(!createduser){
        throw new ApiError(500, "Something went wrogn while registeirng a user ")
    }

    return res
    .status(201)
    .json(new ApiResponse(200, createduser, "User Register successfully "))

})

export {
    registerUser
}