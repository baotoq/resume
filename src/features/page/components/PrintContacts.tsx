import { Globe, Mail, Phone } from "lucide-react";
import type { ComponentType } from "react";
import { FaGithub, FaLinkedin } from "react-icons/fa6";

type Contact = {
  href: string;
  text: string;
  Icon: ComponentType<{ className?: string }>;
  external?: boolean;
};

const shortUrl = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export function PrintContacts({
  email,
  phone,
  website,
  github,
  linkedin,
}: {
  email: string;
  phone: string;
  website?: string;
  github: string;
  linkedin: string;
}) {
  const contacts: Contact[] = [
    ...(email ? [{ href: `mailto:${email}`, text: email, Icon: Mail }] : []),
    ...(phone ? [{ href: `tel:${phone}`, text: phone, Icon: Phone }] : []),
    ...(website
      ? [
          {
            href: website,
            text: shortUrl(website),
            Icon: Globe,
            external: true,
          },
        ]
      : []),
    { href: github, text: shortUrl(github), Icon: FaGithub, external: true },
    {
      href: linkedin,
      text: shortUrl(linkedin),
      Icon: FaLinkedin,
      external: true,
    },
  ];

  return (
    <div className="hidden flex-wrap gap-1.5 text-sm print:flex">
      {contacts.map(({ href, text, Icon, external }) => (
        <a
          key={href}
          href={href}
          className="inline-flex items-center gap-1.5 rounded-full border border-primary/35 px-2.5 py-0.5 text-foreground no-underline"
        >
          <Icon className="size-3" />
          {text}
          {external && <span className="text-muted-foreground">↗</span>}
        </a>
      ))}
    </div>
  );
}
