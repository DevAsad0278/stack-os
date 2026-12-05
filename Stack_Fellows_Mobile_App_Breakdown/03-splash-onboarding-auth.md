# 03 — Splash, Onboarding & Authentication

## Splash screen
- Pure white background.
- Original Stack Fellows logo centered.
- No extra text or decorative graphics unless a short brand label is approved.
- Keep the splash brief and transition to the next screen.

## Optional loading screen
- Original logo.
- Small restrained progress indicator.
- White background.
- Do not show fake progress that appears stuck.

## Login screen
- Logo and Stack Fellows OS label.
- Heading: Welcome Back.
- Supporting text: Sign in to manage your workspace.
- Email or username field.
- Password field with show/hide control.
- Forgot Password link.
- Sign In primary button.
- Clear validation and server error messages.
- Optional biometric sign-in only after secure authentication is implemented.

## Forgot password
- Email field.
- Send reset link action.
- Success and error states.
- Back to login navigation.

## OTP / verification
Only include if the selected authentication provider requires it:
- OTP input with accessible digit entry.
- Resend timer and error handling.
- Verification success state.

## Session handling
- Securely store tokens using platform-secure storage.
- Support sign out.
- Handle expired sessions.
- Never store passwords in local storage or plain text.
- Use demo credentials only in the prototype and clearly label them.
