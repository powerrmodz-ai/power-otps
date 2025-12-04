export interface SmsRecord {
  timestamp: string;
  country: string;
  fullPhone: string;
  maskedPhone: string;
  service: string;
  message: string;
  otpCode: string | null;
}

export interface PhoneNumberRecord {
  countryGroup: string;
  countryName: string;
  number: string;
}

export interface ApiDataResponse {
  aaData: string[][];
  iTotalDisplayRecords?: number;
}
