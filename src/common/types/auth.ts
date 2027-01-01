import type { User } from 'firebase/auth';

export interface SignUpResult {
  user: User;
  profileUpdated: boolean;
  verificationEmailSent: boolean;
}

export type SignUpSuccessKind = '' | 'complete' | 'partial';

export interface AccountMfaProps {
  user: User;
}
