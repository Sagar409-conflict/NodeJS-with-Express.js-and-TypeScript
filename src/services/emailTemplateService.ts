import fs from 'fs';
import path from 'path';

interface EmailTemplateData {
  [key: string]: any;
}

interface BaseTemplateData {
  title: string;
  companyName: string;
  headerSubtitle: string;
  currentYear: number;
  companyAddress: string;
  unsubscribeUrl?: string;
}

class EmailTemplateService {
  private templatesPath: string;

  constructor() {
    this.templatesPath = path.join(__dirname, '../templates/email');
  }

  /**
   * Load and compile an email template with data
   */
  async renderTemplate(
    templateName: string,
    data: EmailTemplateData,
    baseData?: Partial<BaseTemplateData>,
  ): Promise<{ html: string; text: string }> {
    try {
      // Load base template
      const baseTemplate = await this.loadTemplate('base.html');

      // Load specific template
      const contentTemplate = await this.loadTemplate(`${templateName}.html`);

      // Prepare base data with defaults
      const baseTemplateData: BaseTemplateData = {
        title: data.title || 'Email from ' + (process.env.COMPANY_NAME || 'Our Company'),
        companyName: process.env.COMPANY_NAME || 'Our Company',
        headerSubtitle: data.headerSubtitle || 'Thank you for choosing us',
        currentYear: new Date().getFullYear(),
        companyAddress: process.env.COMPANY_ADDRESS || '123 Business St, City, State 12345',
        ...baseData,
      };

      // Render content template with data
      const renderedContent = this.replaceVariables(contentTemplate, data);

      // Render base template with content and base data
      const html = this.replaceVariables(baseTemplate, {
        ...baseTemplateData,
        content: renderedContent,
      });

      // Generate plain text version
      const text = this.htmlToText(html);

      return { html, text };
    } catch (error) {
      console.error(`Error rendering email template ${templateName}:`, error);
      throw new Error(`Failed to render email template: ${templateName}`);
    }
  }

  /**
   * Load template file
   */
  private async loadTemplate(fileName: string): Promise<string> {
    const filePath = path.join(this.templatesPath, fileName);

    try {
      return await fs.promises.readFile(filePath, 'utf-8');
    } catch (error) {
      throw new Error(`Template file not found: ${fileName}`);
    }
  }

  /**
   * Replace variables in template with data
   */
  private replaceVariables(template: string, data: EmailTemplateData): string {
    let result = template;

    // Simple variable replacement: {{variable}}
    result = result.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      return data[key] !== undefined ? String(data[key]) : match;
    });

    // Conditional blocks: {{#if variable}}...{{/if}}
    result = result.replace(/\{\{#if\s+(\w+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (match, key, content) => {
      return data[key] ? content : '';
    });

    // Conditional blocks: {{#unless variable}}...{{/unless}}
    result = result.replace(
      /\{\{#unless\s+(\w+)\}\}([\s\S]*?)\{\{\/unless\}\}/g,
      (match, key, content) => {
        return !data[key] ? content : '';
      },
    );

    return result;
  }

  /**
   * Convert HTML to plain text
   */
  private htmlToText(html: string): string {
    return html
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '') // Remove style tags
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '') // Remove script tags
      .replace(/<[^>]+>/g, '') // Remove HTML tags
      .replace(/\s+/g, ' ') // Replace multiple whitespace with single space
      .replace(/&nbsp;/g, ' ') // Replace &nbsp; with space
      .replace(/&amp;/g, '&') // Replace &amp; with &
      .replace(/&lt;/g, '<') // Replace &lt; with <
      .replace(/&gt;/g, '>') // Replace &gt; with >
      .replace(/&quot;/g, '"') // Replace &quot; with "
      .trim();
  }

  /**
   * Predefined template methods for common emails
   */
  async renderEmailVerification(data: {
    firstName: string;
    email: string;
    verificationUrl: string;
    expirationHours?: number;
  }): Promise<{ html: string; text: string }> {
    return this.renderTemplate('email-verification', {
      ...data,
      title: 'Email Verification Required',
      headerSubtitle: 'Please verify your email address',
      expirationHours: data.expirationHours || 24,
    });
  }

  async renderPasswordReset(data: {
    firstName: string;
    email: string;
    resetUrl: string;
    expirationHours?: number;
  }): Promise<{ html: string; text: string }> {
    return this.renderTemplate('password-reset', {
      ...data,
      title: 'Password Reset Request',
      headerSubtitle: 'Reset your password securely',
      expirationHours: data.expirationHours || 1,
    });
  }

  async renderWelcome(data: {
    firstName: string;
    email: string;
    dashboardUrl: string;
  }): Promise<{ html: string; text: string }> {
    return this.renderTemplate('welcome', {
      ...data,
      title: 'Welcome to Our Platform!',
      headerSubtitle: 'Your account is ready to use',
    });
  }

  async renderPasswordChanged(data: {
    firstName: string;
    email: string;
    changeTime: string;
    ipAddress: string;
    userAgent: string;
    securityUrl: string;
  }): Promise<{ html: string; text: string }> {
    return this.renderTemplate('password-changed', {
      ...data,
      title: 'Password Changed Successfully',
      headerSubtitle: 'Your account security has been updated',
    });
  }

  /**
   * Create custom template
   */
  async createCustomTemplate(
    templateName: string,
    data: EmailTemplateData,
    customContent: string,
  ): Promise<{ html: string; text: string }> {
    // Save custom template temporarily or use it directly
    const baseTemplate = await this.loadTemplate('base.html');

    const baseTemplateData = {
      title: data.title || 'Email Notification',
      companyName: process.env.COMPANY_NAME || 'Our Company',
      headerSubtitle: data.headerSubtitle || 'Important Information',
      currentYear: new Date().getFullYear(),
      companyAddress: process.env.COMPANY_ADDRESS || '123 Business St, City, State 12345',
    };

    const renderedContent = this.replaceVariables(customContent, data);
    const html = this.replaceVariables(baseTemplate, {
      ...baseTemplateData,
      content: renderedContent,
    });

    const text = this.htmlToText(html);

    return { html, text };
  }
}

export default new EmailTemplateService();
