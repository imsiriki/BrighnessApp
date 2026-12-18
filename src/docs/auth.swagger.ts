
/**
 * @swagger
 * /auth/otp/request:
 *   post:
 *     summary: Send OTP for login or registration
 *     description: Existing accounts receive a login OTP; new email addresses receive a registration OTP. Device fields are required for existing accounts.
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/OtpRequest'
 *     responses:
 *       200:
 *         description: OTP sent successfully. The response flow identifies login or registration.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OtpRequestResponse'
 *       400:
 *         description: Invalid email or unable to send OTP
 */

/**
 * @swagger
 * /auth/otp/verify:
 *   post:
 *     summary: Verify email OTP for login or registration
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/OtpVerify'
 *     responses:
 *       200:
 *         description: Existing users receive login tokens and user details. New users receive a registration token.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OtpVerifyResponse'
 *       400:
 *         description: Invalid or expired OTP
 */

/**
 * @swagger
 * /auth/firebase:
 *   post:
 *     summary: Login with Firebase phone authentication
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/FirebaseLogin'
 *     responses:
 *       200:
 *         description: Firebase login successful
 *       401:
 *         description: Invalid Firebase token
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       200:
 *         description: User registered successfully
 *       400:
 *         description: Invalid registration details
 */

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login using email or phone and password
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Login successful. Returns access and refresh tokens.
 *       401:
 *         description: Invalid credentials
 */

/**
 * @swagger
 * /auth/password/forgot:
 *   post:
 *     summary: Request password reset OTP
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ForgotPassword'
 *     responses:
 *       200:
 *         description: Password reset request processed
 */

/**
 * @swagger
 * /auth/password/reset:
 *   post:
 *     summary: Reset user password
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ResetPassword'
 *     responses:
 *       200:
 *         description: Password changed successfully
 *       400:
 *         description: Invalid OTP or challenge
 */

/**
 * @swagger
 * /auth/token/refresh:
 *   post:
 *     summary: Refresh access token
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RefreshToken'
 *     responses:
 *       200:
 *         description: New access and refresh tokens generated
 *       401:
 *         description: Invalid refresh token
 */

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Logout user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LogoutRequest'
 *     responses:
 *       200:
 *         description: User logged out successfully
 */
