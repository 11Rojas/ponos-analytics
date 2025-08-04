import { compare, hash } from "bcryptjs";
import { model, models, Schema } from "mongoose";
import type {
  IUserDocument,
  IUserMethods,
  IUserModel,
  IUserStatics,
} from "@/interfaces/user";

/**
 * User Schema - Mongoose schema for user management
 *
 * @description This schema defines the structure for user documents including authentication,
 * company associations, and user status management.
 *
 * @example
 * ```typescript
 * const user = new UserModel({
 *   firstName: 'John',
 *   lastName: 'Doe',
 *   email: 'john@example.com',
 *   password: 'securePassword123'
 * });
 * await user.save();
 * ```
 */
const UserSchema = new Schema<
  IUserDocument,
  IUserModel,
  IUserMethods,
  IUserStatics
>({
  firstName: {
    type: String,
    required: true,
    description: "User first name",
  },
  lastName: {
    type: String,
    required: true,
    description: "User last name",
  },
  email: {
    type: String,
    required: true,
    unique: true,
    description: "User email address (must be unique)",
  },
  password: {
    type: String,
    required: true,
    select: false,
    description: "Hashed user password (not selected by default)",
  },
  company: [
    {
      type: Schema.Types.ObjectId,
      ref: "Company",
      role: {
        type: Schema.Types.ObjectId,
        ref: "Role",
        description: "User role within the company",
      },
      description: "Companies where the user has a role",
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
    description: "Timestamp when the user was created",
  },
  updatedAt: {
    type: Date,
    default: Date.now,
    description: "Timestamp when the user was last updated",
  },
  companyOnMyOwnership: [
    {
      type: Schema.Types.ObjectId,
      ref: "Company",
      description: "Companies owned by this user",
    },
  ],
  isActive: {
    type: Boolean,
    default: false,
    description: "Whether the user account is active",
  },
});

/**
 * Compare user password with provided password
 *
 * @description Compares the provided password with the user's hashed password
 *
 * @param {string} password - The password to compare
 * @returns {Promise<boolean>} True if passwords match, false otherwise
 *
 * @example
 * ```typescript
 * const user = await UserModel.findById(userId);
 * const isValid = await user.comparePassword('myPassword');
 * if (isValid) {
 *   // Password is correct
 * }
 * ```
 */
UserSchema.methods.comparePassword = async function (
  password: string,
): Promise<boolean> {
  // If password is not available (due to select: false), fetch it
  if (!this.password) {
    const UserModel = this.constructor as IUserModel;
    const userWithPassword = await UserModel.findById(this._id).select(
      "+password",
    );
    if (!userWithPassword) {
      return false;
    }
    return await compare(password, userWithPassword.password);
  }

  return await compare(password, this.password);
};

/**
 * Hash the user's password
 *
 * @description Hashes the user's password using bcrypt with salt rounds of 10
 *
 * @returns {Promise<void>} Promise that resolves when password is hashed
 *
 * @example
 * ```typescript
 * const user = new UserModel({ email: 'test@example.com', password: 'plainPassword' });
 * await user.hashPassword(); // Password is now hashed
 * ```
 */
UserSchema.methods.hashPassword = async function (): Promise<void> {
  this.password = await hash(this.password, 10);
};

/**
 * Find user by email address
 *
 * @description Static method to find a user by their email address with optional field selection
 *
 * @param {string} email - The email address to search for
 * @param {Object} select - Optional object specifying which fields to include/exclude
 * @returns {Promise<IUserDocument | null>} User document if found, null otherwise
 *
 * @example
 * ```typescript
 * // Find user with all fields
 * const user = await UserModel.findEmail('john@example.com');
 *
 * // Find user with only specific fields
 * const user = await UserModel.findEmail('john@example.com', { firstName: 1, email: 1 });
 *
 * // Find user excluding password
 * const user = await UserModel.findEmail('john@example.com', { password: 0 });
 * ```
 */
UserSchema.statics.findEmail = async function (
  email: string,
  select: any = {},
): Promise<IUserDocument | null> {
  if (Object.keys(select).length > 0) {
    return await this.findOne({ email }).select(select).exec();
  }
  return await this.findOne({ email }).exec();
};

/**
 * Pre-save middleware for password hashing
 *
 * @description Automatically hashes the password before saving if it has been modified
 *
 * @param {Function} next - Mongoose middleware next function
 *
 * @example
 * ```typescript
 * // Password will be automatically hashed on save
 * const user = new UserModel({ email: 'test@example.com', password: 'plainPassword' });
 * await user.save(); // Password is automatically hashed
 * ```
 */
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  try {
    this.password = await hash(this.password, 10);
    next();
  } catch (error) {
    next(error as Error);
  }
});

/**
 * User Model
 *
 * @description Mongoose model for User documents with all methods and statics
 *
 * @example
 * ```typescript
 * // Create a new user
 * const user = new UserModel({
 *   firstName: 'John',
 *   lastName: 'Doe',
 *   email: 'john@example.com',
 *   password: 'securePassword'
 * });
 * await user.save();
 *
 * // Find user by email
 * const user = await UserModel.findEmail('john@example.com');
 *
 * // Compare password
 * const isValid = await user.comparePassword('securePassword');
 * ```
 */
const UserModel =
  (models.User as IUserModel) ||
  model<IUserDocument, IUserModel>("User", UserSchema);
export { UserModel };
