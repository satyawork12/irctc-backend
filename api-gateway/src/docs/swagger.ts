export const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "IRCTC Backend API Gateway",
    version: "1.0.0",
    description:
      "Interactive API Documentation for the IRCTC Microservices Architecture routed through the API Gateway.",
  },
  servers: [
    {
      url: "http://localhost:4000",
      description: "API Gateway (Local)",
    },
  ],
  tags: [
    { name: "Health", description: "Gateway and system health checks" },
    { name: "Auth", description: "Authentication, session management, and token rotation" },
    { name: "Users", description: "User registration, retrieval, and profile management" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description:
          "Enter your JWT accessToken received from /api/v1/auth/login or /api/v1/auth/refresh.",
      },
    },
    schemas: {
      ErrorResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Error message description" },
          errors: {
            type: "array",
            items: {
              type: "object",
              properties: {
                field: { type: "string", example: "email" },
                message: { type: "string", example: "Invalid email address" },
              },
            },
          },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid", example: "08da80a4-0b0f-46eb-a6bf-041da269acc1" },
          email: { type: "string", format: "email", example: "satya@example.com" },
          firstName: { type: "string", example: "Satya" },
          lastName: { type: "string", nullable: true, example: "Prakash" },
          phoneNumber: { type: "string", nullable: true, example: "+919876543210" },
          role: { type: "string", enum: ["USER", "ADMIN"], example: "USER" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      RegisterRequest: {
        type: "object",
        required: ["email", "password", "firstName"],
        properties: {
          email: { type: "string", format: "email", example: "user@example.com" },
          password: { type: "string", minLength: 8, maxLength: 72, example: "StrongPassword123" },
          firstName: { type: "string", example: "Satya" },
          lastName: { type: "string", example: "Prakash" },
          phoneNumber: { type: "string", example: "+919876543210" },
        },
      },
      LoginRequest: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email", example: "satya@example.com" },
          password: { type: "string", example: "StrongPassword123" },
        },
      },
      LoginResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string", example: "Login successful" },
          data: {
            type: "object",
            properties: {
              user: { $ref: "#/components/schemas/User" },
              sessionId: { type: "string", format: "uuid" },
              accessToken: { type: "string" },
              refreshToken: { type: "string" },
            },
          },
        },
      },
      RefreshRequest: {
        type: "object",
        required: ["sessionId", "refreshToken"],
        properties: {
          sessionId: {
            type: "string",
            format: "uuid",
            example: "8de1a8a4-5429-4208-bdb0-08a7dcfb1ac0",
          },
          refreshToken: {
            type: "string",
            example: "4a71bc9e05fbc31a892b1928374...",
          },
        },
      },
      RefreshResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string", example: "Token refreshed successfully" },
          data: {
            type: "object",
            properties: {
              accessToken: { type: "string" },
              refreshToken: { type: "string" },
              sessionId: { type: "string", format: "uuid" },
            },
          },
        },
      },
      UpdateUserRequest: {
        type: "object",
        properties: {
          firstName: { type: "string", example: "UpdatedFirstName" },
          lastName: { type: "string", example: "UpdatedLastName" },
          phoneNumber: { type: "string", example: "+919876543210" },
        },
      },
    },
  },
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "API Gateway Health Check",
        description: "Returns the status of the API Gateway.",
        responses: {
          200: {
            description: "Gateway is up and running",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "API Gateway is healthy" },
                    status: { type: "string", example: "UP" },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/api/v1/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "User Login",
        description:
          "Authenticates user credentials, creates a Redis session, and returns access and refresh tokens.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginRequest" },
            },
          },
        },
        responses: {
          200: {
            description: "Authentication successful",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/LoginResponse" },
              },
            },
          },
          400: {
            description: "Validation failed",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          401: {
            description: "Invalid email or password",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/v1/auth/refresh": {
      post: {
        tags: ["Auth"],
        summary: "Refresh Access Token",
        description:
          "Rotates the refresh token and issues a new access token for an active session.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RefreshRequest" },
            },
          },
        },
        responses: {
          200: {
            description: "Tokens rotated successfully",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/RefreshResponse" },
              },
            },
          },
          400: {
            description: "Validation failed",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          401: {
            description: "Invalid or reused refresh token / session expired",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/v1/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "User Logout",
        description:
          "Revokes the session from Redis. The current access token and refresh token can no longer be used.",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Logout successful",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "Logout successful" },
                  },
                },
              },
            },
          },
          401: {
            description: "Unauthorized / Session already expired",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/v1/users": {
      post: {
        tags: ["Users"],
        summary: "Register a New User",
        description: "Creates a new user profile in the database.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RegisterRequest" },
            },
          },
        },
        responses: {
          201: {
            description: "User created successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "User created successfully" },
                    data: { $ref: "#/components/schemas/User" },
                  },
                },
              },
            },
          },
          400: {
            description: "Validation error (invalid email format, password too short)",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          409: {
            description: "Email or phone number already exists",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
      get: {
        tags: ["Users"],
        summary: "Get All Users",
        description: "Retrieves a list of all registered users. Requires authentication.",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "List of users",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    count: { type: "integer", example: 5 },
                    data: {
                      type: "array",
                      items: { $ref: "#/components/schemas/User" },
                    },
                  },
                },
              },
            },
          },
          401: {
            description: "Unauthorized (missing or invalid Bearer token)",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/api/v1/users/{id}": {
      get: {
        tags: ["Users"],
        summary: "Get User By ID",
        description: "Retrieves details for a specific user UUID. Requires authentication.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "The UUID of the user",
            schema: { type: "string", format: "uuid" },
            example: "e164831f-7aac-4f93-8953-4cc88620b88b",
          },
        ],
        responses: {
          200: {
            description: "User details",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    data: { $ref: "#/components/schemas/User" },
                  },
                },
              },
            },
          },
          400: {
            description: "Validation error (invalid UUID format)",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          401: {
            description: "Unauthorized",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: {
            description: "User not found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
      patch: {
        tags: ["Users"],
        summary: "Update User",
        description: "Updates profile fields for a user. Requires authentication.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "The UUID of the user",
            schema: { type: "string", format: "uuid" },
            example: "e164831f-7aac-4f93-8953-4cc88620b88b",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/UpdateUserRequest" },
            },
          },
        },
        responses: {
          200: {
            description: "User updated successfully",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: { type: "string", example: "User updated successfully" },
                    data: { $ref: "#/components/schemas/User" },
                  },
                },
              },
            },
          },
          400: {
            description: "Validation error",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          401: {
            description: "Unauthorized",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: {
            description: "User not found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
      delete: {
        tags: ["Users"],
        summary: "Delete User",
        description: "Deletes a user by UUID. Requires authentication.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "The UUID of the user",
            schema: { type: "string", format: "uuid" },
            example: "e164831f-7aac-4f93-8953-4cc88620b88b",
          },
        ],
        responses: {
          204: {
            description: "User deleted successfully",
          },
          400: {
            description: "Validation error (invalid UUID format)",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          401: {
            description: "Unauthorized",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: {
            description: "User not found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
  },
};
