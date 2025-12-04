import { ApiDataResponse, PhoneNumberRecord, SmsRecord } from '../types';

const CORS_PROXY = "https://corsproxy.io/?";
const API_BASE = "https://jahangirdatabase.vercel.app/api/otp";

// Helper to safely extract country name from "Country - Group" string
const extractCountryName = (groupString: string): string => {
  if (!groupString || typeof groupString !== 'string') return 'Unknown';
  return groupString.split('-')[0].trim();
};

// Helper to mask phone numbers
const maskNumber = (numberStr: string): string => {
  if (!numberStr || typeof numberStr !== 'string' || numberStr.length <= 7) {
    return numberStr || 'N/A';
  }
  const firstFour = numberStr.substring(0, 4);
  const lastThree = numberStr.substring(numberStr.length - 3);
  const middleMask = '×'.repeat(Math.max(0, numberStr.length - 7));
  return `${firstFour}${middleMask}${lastThree}`;
};

// Extract OTP from message text
const extractOtp = (message: string): string | null => {
  const match = message.match(/(\b\d{3}-\d{3}\b|\b\d{3} \d{3}\b|\b\d{3,8}\b)/);
  return match ? match[0] : null;
};

export const fetchNumbers = async (): Promise<PhoneNumberRecord[]> => {
  const url = `${CORS_PROXY}${encodeURIComponent(`${API_BASE}?type=numbers`)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to fetch numbers');
  
  const data: ApiDataResponse = await response.json();
  
  if (!data.aaData) return [];

  return data.aaData
    .filter(row => row.length > 2 && row[2] && row[2].trim().length > 0)
    .map(row => ({
      countryGroup: row[0],
      countryName: extractCountryName(row[0]),
      number: row[2]
    }));
};

export const fetchSms = async (): Promise<SmsRecord[]> => {
  const url = `${CORS_PROXY}${encodeURIComponent(`${API_BASE}?type=sms&iDisplayLength=500`)}`; // Limited to 500 for performance
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to fetch SMS');

  const data: ApiDataResponse = await response.json();

  if (!data.aaData) return [];

  return data.aaData
    .filter(row => row.length >= 5 && typeof row[0] === 'string' && row[0].includes('-'))
    .map(row => ({
      timestamp: row[0],
      country: extractCountryName(row[1]),
      fullPhone: row[2],
      maskedPhone: maskNumber(row[2]),
      service: row[3],
      message: row[4],
      otpCode: extractOtp(row[4])
    }));
};
