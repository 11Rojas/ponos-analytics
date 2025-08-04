import { Document, Model, Types } from "mongoose";

/**
 * User Company Interface - Represents a user's association with a company
 *
 * @description This interface defines the structure for a user's relationship
 * with a company, including their role within that company.
 *
 * @example
 * ```typescript
 * const userCompany: IUserCompany = {
 *   _id: new Types.ObjectId('507f1f77bcf86cd799439011'),
 *   role: new Types.ObjectId('507f1f77bcf86cd799439012')
 * };
 * ```
 */
interface IUserCompany {
  /**
   * Company ObjectId - Reference to the company document
   *
   * @description The unique identifier of the company this user belongs to
   * @example new Types.ObjectId('507f1f77bcf86cd799439011')
   */
  _id: Types.ObjectId;

  /**
   * User's role within the company
   *
   * @description Reference to the role document that defines user's permissions
   * @example new Types.ObjectId('507f1f77bcf86cd799439012')
   */
  role: Types.ObjectId;
}

/**
 * User Instance Methods Interface
 *
 * @description Defines methods that are available on individual user document instances
 */
interface IUserMethods {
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
   * ```
   */
  comparePassword(password: string): Promise<boolean>;

  /**
   * Hash the user's password
   *
   * @description Hashes the user's password using bcrypt
   *
   * @returns {Promise<void>} Promise that resolves when password is hashed
   *
   * @example
   * ```typescript
   * const user = new UserModel({ email: 'test@example.com', password: 'plainPassword' });
   * await user.hashPassword(); // Password is now hashed
   * ```
   */
  hashPassword(): Promise<void>;
}

/**
 * User Static Methods Interface
 *
 * @description Defines static methods that are available on the User model class
 */
interface IUserStatics {
  /**
   * Find user by email address
   *
   * @description Static method to find a user by their email address with optional field selection
   *
   * @param {string} email - The email address to search for
   * @param {any} select - Optional object specifying which fields to include/exclude
   * @returns {Promise<IUserDocument | null>} User document if found, null otherwise
   *
   * @example
   * ```typescript
   * // Find user with all fields
   * const user = await UserModel.findEmail('john@example.com');
   *
   * // Find user with only specific fields
   * const user = await UserModel.findEmail('john@example.com', { firstName: 1, email: 1 });
   * ```
   */
  findEmail(email: string, select: any): Promise<IUserDocument | null>;
}

/**
 * User Document Interface - Main user document structure
 *
 * @description This interface represents a user document in the database, including
 * all properties, instance methods, and extending the Mongoose Document interface.
 *
 * @example
 * ```typescript
 * const user: IUserDocument = {
 *   firstName: 'John',
 *   lastName: 'Doe',
 *   email: 'john@example.com',
 *   password: 'hashedPassword123',
 *   company: [
 *     {
 *       _id: new Types.ObjectId('507f1f77bcf86cd799439011'),
 *       role: new Types.ObjectId('507f1f77bcf86cd799439012')
 *     }
 *   ],
 *   createdAt: new Date(),
 *   updatedAt: new Date(),
 *   companyOnMyOwnership: [new Types.ObjectId('507f1f77bcf86cd799439013')],
 *   isActive: true
 * };
 * ```
 */
interface IUserDocument extends Document, IUserMethods {
  /**
   * User's first name
   *
   * @description The user's given name
   * @example 'John'
   */
  firstName: string;

  /**
   * User's last name
   *
   * @description The user's family name
   * @example 'Doe'
   */
  lastName: string;

  /**
   * User's email address
   *
   * @description Unique email address used for authentication
   * @example 'john.doe@example.com'
   */
  email: string;

  /**
   * User's hashed password
   *
   * @description Password hash generated using bcrypt
   * @example '$2a$10$hashedPasswordString'
   */
  password: string;

  /**
   * Companies where the user has a role
   *
   * @description Array of company associations with roles
   * @example [{ _id: companyId, role: roleId }]
   */
  company: Types.Array<IUserCompany>;

  /**
   * Creation timestamp
   *
   * @description Automatically set when the user is created
   * @example new Date('2024-01-15T10:30:00Z')
   */
  createdAt: Date;

  /**
   * Last update timestamp
   *
   * @description Automatically updated whenever the user is modified
   * @example new Date('2024-01-15T14:45:00Z')
   */
  updatedAt: Date;

  /**
   * Companies owned by this user
   *
   * @description Array of ObjectIds referencing companies where this user is the owner
   * @example [new Types.ObjectId('507f1f77bcf86cd799439013')]
   */
  companyOnMyOwnership: Types.Array<Types.ObjectId>;

  /**
   * User account status
   *
   * @description Whether the user account is active or not
   * @example true
   */
  isActive: boolean;
}

/**
 * User Model Interface - Combines document, methods, and statics
 *
 * @description This interface represents the complete User model with all
 * document properties, instance methods, and static methods.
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
 *
 * // Use static method
 * const foundUser = await UserModel.findEmail('john@example.com');
 *
 * // Use instance method
 * const isValid = await foundUser.comparePassword('securePassword');
 * ```
 */
interface IUserModel
  extends Model<IUserDocument, {}, IUserMethods>,
    IUserStatics {}

export type { IUserDocument, IUserModel, IUserMethods, IUserStatics };
