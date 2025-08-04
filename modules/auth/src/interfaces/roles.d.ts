import { Document, Types } from "mongoose";

/**
 * Role Interface - Defines the structure for role documents
 *
 * @description This interface represents a role within a company, including permissions
 * and metadata. Roles are used to control access and permissions for users within
 * different companies.
 *
 * @example
 * ```typescript
 * const role: IRole = {
 *   name: 'Admin',
 *   description: 'Full administrative access',
 *   permissions: ['read', 'write', 'delete', 'admin'],
 *   company: new Types.ObjectId('507f1f77bcf86cd799439011'),
 *   createdAt: new Date(),
 *   updatedAt: new Date()
 * };
 * ```
 */
interface IRole extends Document {
  /**
   * Role name - Unique identifier for the role
   *
   * @description The name of the role (e.g., 'Admin', 'Manager', 'Employee')
   * @example 'Admin', 'Manager', 'Employee'
   */
  name: string;

  /**
   * Role description - Human-readable description of the role
   *
   * @description A detailed description explaining what this role entails
   * @example 'Full administrative access to all company features'
   */
  description: string;

  /**
   * Role permissions - Array of permission strings
   *
   * @description List of permissions granted to users with this role.
   * Common permissions include: 'read', 'write', 'delete', 'admin', 'manage_users'
   *
   * @example ['read', 'write', 'delete', 'admin']
   * @example ['read', 'write']
   */
  permissions: string[];

  /**
   * Creation timestamp
   *
   * @description Automatically set when the role is created
   * @example new Date('2024-01-15T10:30:00Z')
   */
  createdAt: Date;

  /**
   * Last update timestamp
   *
   * @description Automatically updated whenever the role is modified
   * @example new Date('2024-01-15T14:45:00Z')
   */
  updatedAt: Date;

  /**
   * Associated company - Reference to the company this role belongs to
   *
   * @description ObjectId reference to the Company document that owns this role
   * @example new Types.ObjectId('507f1f77bcf86cd799439011')
   */
  company: Types.ObjectId;
}

export default IRole;
