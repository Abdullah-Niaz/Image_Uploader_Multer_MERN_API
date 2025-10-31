import mongoose, { mongo } from "mongoose";

const ImageSchema = new mongoose.Schema({
    filename: {
        type: String,
        required: true
    },
    originalName: {
        type: String,
    },
    mimetype: {
        type: String,
    },
    size: {
        type: Number,
    },
    url: {
        type: String,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    }
})




const ImageModel = mongoose.model("Image", ImageSchema);

export default ImageModel;