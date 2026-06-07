import mongoose from "mongoose"

const userSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true, unique: true },
    phone: { type: String, required: false },
    isAdmin: { type: Boolean, required: true, default: false },
    address: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "address",
        required: false,
        default: null
    },
    cardcomToken: {
        type: String,
    },
    subscriptionType: { type: String, enum: ['home', 'email'], default: 'email' },
//subscriptionId
    subscriptionStart: Date,
    subscriptionEnd: Date
});

export default mongoose.model('User', userSchema)

