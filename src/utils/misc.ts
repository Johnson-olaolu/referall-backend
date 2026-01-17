/**
 * Generate a random referral code
 * @param length - Length of the referral code (default: 8)
 * @returns A random alphanumeric referral code in uppercase
 */
export function generateReferralCode(length: number = 8): string {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let referralCode = '';

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    referralCode += characters[randomIndex];
  }

  return referralCode;
}
