const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        nome: { type: String, required: true, trim: true },
        telefone: { type: String, required: true},
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        senha: {type: String, required: true},
        papel: {type: String, enum: ["cliente", "admin"], default: "cliente"},
    },
    { timestamps: true}
);

module.exports = mongoose.model("User", userSchema);