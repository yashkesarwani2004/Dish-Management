import mongoose from 'mongoose';

const dishSchema = new mongoose.Schema(
  {
    dishId: {
      type: String,
      required: [true, 'Dish ID is required'],
      unique: true,
      trim: true,
      index: true,
    },
    dishName: {
      type: String,
      required: [true, 'Dish name is required'],
      trim: true,
    },
    imageUrl: {
      type: String,
      required: [true, 'Dish image URL is required'],
      trim: true,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, // Auto-generates createdAt and updatedAt fields
  }
);

// Optimize JSON and Object representations
dishSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret) {
    delete ret._id; // Frontend will use id (which references Mongoose's _id) or dishId
  },
});

const Dish = mongoose.model('Dish', dishSchema);

export default Dish;
