import { type FormEventHandler, useState } from "react";
import { Button, Form, Input, Label } from "reactstrap";
import constants from "../constants";

function buildMailto(data: FormData): string {
  const field = (name: string) => {
    const value = data.get(name);
    return typeof value === "string" ? value.trim() : "";
  };
  const contact = [
    `Name: ${field("fullName")}`,
    field("companyName") && `Company: ${field("companyName")}`,
    `Email: ${field("email")}`,
    `Phone: ${field("phoneNumber")}`,
  ].filter(Boolean);

  const subject = `Website message from ${field("fullName")}`;
  // Email apps expect CRLF line breaks in a mailto link.
  const body = `${field("message")}\n\n${contact.join("\n")}`.replace(/\r?\n/g, "\r\n");
  return `mailto:${constants.COMPANY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function ContactForm() {
  const [mailto, setMailto] = useState<string>();

  const onSubmit: FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    const link = buildMailto(new FormData(e.currentTarget));
    setMailto(link);
    window.location.href = link;
  };

  return (
    <Form className="contact-form" onSubmit={onSubmit}>
      <h3>Send Us a Message</h3>

      <p>
        We take our commitment to our clients seriously. If you cannot find the answer to your
        questions on our site, or would like to inquire about future partnerships and projects,
        please do not hesitate to contact us.
      </p>
      <div className="contact-form__row">
        <Label for="fullName">
          Full Name
          <Input type="text" id="fullName" name="fullName" placeholder="Full Name" required />
        </Label>
        <Label for="companyName">
          Company Name (Optional)
          <Input type="text" id="companyName" name="companyName" placeholder="Company Name" />
        </Label>
      </div>

      <div className="contact-form__row">
        <Label for="email">
          Email
          <Input type="email" id="email" name="email" placeholder="Email" required />
        </Label>

        <Label for="phoneNumber">
          Phone Number
          <Input
            type="tel"
            id="phoneNumber"
            name="phoneNumber"
            placeholder="(555) 555 - 5555"
            required
          />
        </Label>
      </div>

      <Label for="message">
        Message
        {/* Some email apps cut off long mailto links. */}
        <Input
          type="textarea"
          id="message"
          name="message"
          placeholder="Ask us anything!"
          maxLength={1200}
          required
        />
      </Label>
      <div className="contact-form__send">
        <Button className="gold-btn" type="submit">
          Write Email
        </Button>
        <p role="status">
          {mailto === undefined ? (
            "This opens your email app with your message filled in."
          ) : (
            <>
              Press send in your email app to finish. If it did not open,{" "}
              <a href={mailto}>try again</a> or write to {constants.COMPANY_EMAIL}.
            </>
          )}
        </p>
      </div>
    </Form>
  );
}
