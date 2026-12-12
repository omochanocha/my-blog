import { toLeadingText } from '@/lib/text';

export const LeadingText: React.FC<{ content: string }> = ({ content }) => {
  return <p className="line-clamp-3">{toLeadingText(content, 200)}</p>;
};
