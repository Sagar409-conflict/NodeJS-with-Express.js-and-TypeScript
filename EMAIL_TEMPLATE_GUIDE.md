# Email Template System Documentation

## 📧 Overview

This email template system provides a robust, maintainable way to handle email templates with dynamic content, consistent styling, and easy customization.

## 🏗️ Architecture

```
src/templates/email/
├── base.html                 # Base template with header/footer
├── email-verification.html   # Email verification template
├── password-reset.html       # Password reset template
├── password-changed.html     # Password change notification
└── welcome.html              # Welcome email template

src/services/
└── emailTemplateService.ts   # Template rendering service
```

## 🎨 Features

### ✅ **Professional Design**

- Responsive design that works on all devices
- Modern gradient styling
- Professional typography
- Mobile-optimized layout

### ✅ **Dynamic Content**

- Variable substitution with `{{variableName}}`
- Conditional blocks with `{{#if condition}}...{{/if}}`
- Automatic plain text generation from HTML
- Company branding integration

### ✅ **Security & UX**

- Expiration time notifications
- Security warnings and tips
- Clear call-to-action buttons
- Fallback links for accessibility

## 🔧 Usage

### Basic Template Rendering

```typescript
import emailTemplateService from '../services/emailTemplateService';

// Email verification
const { html, text } = await emailTemplateService.renderEmailVerification({
  firstName: 'John',
  email: 'john@example.com',
  verificationUrl: 'https://app.com/verify?token=abc123',
  expirationHours: 24,
});

// Password reset
const { html, text } = await emailTemplateService.renderPasswordReset({
  firstName: 'John',
  email: 'john@example.com',
  resetUrl: 'https://app.com/reset?token=xyz789',
  expirationHours: 1,
});

// Welcome email
const { html, text } = await emailTemplateService.renderWelcome({
  firstName: 'John',
  email: 'john@example.com',
  dashboardUrl: 'https://app.com/dashboard',
});
```

### Custom Templates

```typescript
// Create custom email content
const customContent = `
<h2>Custom Notification</h2>
<p>Hi {{firstName}},</p>
<p>This is a custom message: {{customMessage}}</p>
<div class="btn-container">
    <a href="{{actionUrl}}" class="btn">Take Action</a>
</div>
`;

const { html, text } = await emailTemplateService.createCustomTemplate(
  'custom-notification',
  {
    firstName: 'John',
    customMessage: 'Your action is required',
    actionUrl: 'https://app.com/action',
    title: 'Custom Notification',
    headerSubtitle: 'Important update for your account',
  },
  customContent,
);
```

## 🎯 Template Variables

### Base Template Variables

```typescript
interface BaseTemplateData {
  title: string; // Email title (appears in email clients)
  companyName: string; // Company name (from env)
  headerSubtitle: string; // Subtitle in header section
  currentYear: number; // Current year for copyright
  companyAddress: string; // Company address (from env)
  unsubscribeUrl?: string; // Optional unsubscribe link
}
```

### Environment Variables

```bash
# Required for templates
COMPANY_NAME=Your Company Name
COMPANY_ADDRESS=123 Business Street, City, State 12345
FRONTEND_URL=https://yourapp.com
```

## 🎨 Template Syntax

### Variable Substitution

```html
<p>Hello {{firstName}},</p>
<p>Your email is {{email}}</p>
```

### Conditional Blocks

```html
{{#if unsubscribeUrl}}
<p><a href="{{unsubscribeUrl}}">Unsubscribe</a></p>
{{/if}} {{#unless isVerified}}
<p>Please verify your email address.</p>
{{/unless}}
```

### Styling Classes

```html
<!-- Buttons -->
<a href="{{url}}" class="btn">Click Here</a>

<!-- Info boxes -->
<div class="info-box">
  <p>Important information here</p>
</div>

<!-- Content sections -->
<div class="email-content">
  <h2>Section Title</h2>
  <p>Content here</p>
</div>
```

## 📱 Responsive Design

The templates are fully responsive and include:

- Mobile-optimized layout
- Scalable fonts and buttons
- Proper spacing on all devices
- Email client compatibility

## 🔒 Security Features

### Built-in Security Elements

- Expiration time warnings
- Security tips and recommendations
- Clear identification of automated emails
- Phishing protection guidance

### Example Security Block

```html
<div class="info-box">
  <p><strong>Security Note:</strong> This link expires in {{expirationHours}} hours.</p>
</div>
```

## 🎨 Customization

### Adding New Templates

1. **Create template file:**

```bash
touch src/templates/email/your-template.html
```

2. **Add template content:**

```html
<h2>Your Template Title</h2>
<p>Hi {{firstName}},</p>
<p>Your custom content with {{dynamicData}}</p>
<div class="btn-container">
  <a href="{{actionUrl}}" class="btn">Action Button</a>
</div>
```

3. **Add method to service:**

```typescript
async renderYourTemplate(data: {
  firstName: string;
  dynamicData: string;
  actionUrl: string;
}): Promise<{ html: string; text: string }> {
  return this.renderTemplate('your-template', {
    ...data,
    title: 'Your Email Title',
    headerSubtitle: 'Subtitle for header',
  });
}
```

### Modifying Base Template

Edit `src/templates/email/base.html` to:

- Change overall styling
- Add/remove header/footer elements
- Modify responsive breakpoints
- Update color scheme

## 🧪 Testing Templates

### Preview Templates

```typescript
// Generate template for testing
const { html } = await emailTemplateService.renderEmailVerification({
  firstName: 'Test User',
  email: 'test@example.com',
  verificationUrl: 'https://example.com/verify?token=test123',
});

// Save to file for browser preview
fs.writeFileSync('preview.html', html);
```

### Email Client Testing

- Test in Gmail, Outlook, Apple Mail
- Check mobile rendering
- Verify all links work correctly
- Test with images disabled

## 🔧 Troubleshooting

### Common Issues

**Template not found:**

```bash
Error: Template file not found: template-name.html
```

- Check file exists in `src/templates/email/`
- Verify file name matches exactly
- Ensure file has `.html` extension

**Variables not replacing:**

```html
<!-- Wrong -->
{variableName}

<!-- Correct -->
{{variableName}}
```

**Styling not working:**

- Check CSS is in `<style>` tags in base template
- Use inline styles for better email client support
- Test across different email clients

## 📈 Best Practices

### Email Content

1. **Keep subject lines under 50 characters**
2. **Use clear, actionable button text**
3. **Include plain text alternative**
4. **Add expiration times for security**
5. **Provide fallback links**

### Template Development

1. **Test across email clients**
2. **Use descriptive variable names**
3. **Include error handling**
4. **Document custom variables**
5. **Keep templates focused and simple**

### Performance

1. **Optimize images**
2. **Minimize CSS**
3. **Use web fonts sparingly**
4. **Test loading times**

## 📚 Examples

Check the `src/services/userService.ts` file to see how the templates are integrated with the authentication system.

## 🔄 Updates

To update templates:

1. Modify HTML files directly
2. Test changes thoroughly
3. Update documentation if needed
4. Consider backward compatibility

The template service automatically handles template loading and compilation, so changes take effect immediately.
