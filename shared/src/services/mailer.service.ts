import { Resend } from 'resend';

export interface MailerServiceConfig {
  apiKey: string;
  from: string;
}

export interface SendMailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  cc?: string | string[];
  bcc?: string | string[];
  replyTo?: string;
}

export class MailerService {
  private readonly resend: Resend;
  private readonly from: string;

  constructor(config: MailerServiceConfig) {
    this.resend = new Resend(config.apiKey);
    this.from = config.from;
  }

  /**
   * Send an email using Resend
   * @param options SendMailOptions
   */
  async send(options: SendMailOptions): Promise<void> {
    const result = await this.resend.emails.send({
      from: this.from,
      to: Array.isArray(options.to) ? options.to : [options.to],
      subject: options.subject,
      html: options.html,
      text: options.text,
      cc: options.cc ? (Array.isArray(options.cc) ? options.cc : [options.cc]) : undefined,
      bcc: options.bcc ? (Array.isArray(options.bcc) ? options.bcc : [options.bcc]) : undefined,
      replyTo: options.replyTo,
    });
    console.log(result);
  }
}
