export interface Credentials {
  username: string;
  password: string;
}

export interface NewRoom {
  roomName: string;
  type: 'Single' | 'Twin' | 'Double' | 'Family' | 'Suite';
  accessible: boolean;
  description: string;
  image: string;
  roomPrice: number;
  features: string[];
}

export interface Room extends NewRoom {
  roomid: number;
}

/** Dates as the app sends them: YYYY-MM-DD. */
export interface Stay {
  checkin: string;
  checkout: string;
}

/** What a stored booking looks like. The app never returns the email and phone. */
export interface Booking {
  bookingid: number;
  roomid: number;
  firstname: string;
  lastname: string;
  depositpaid: boolean;
  bookingdates: Stay;
}

export interface NewBooking extends Omit<Booking, 'bookingid'> {
  email: string;
  phone: string;
}

export interface CreatedBooking {
  bookingid: number;
  booking: Booking;
}

export interface MessageSummary {
  id: number;
  name: string;
  subject: string;
  read: boolean;
}
