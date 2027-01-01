declare module 'react-native-config' {
  export interface NativeConfig {
    API_BASE_URL?: string;
    RAZORPAY_KEY_ID?: string;
    ENABLE_RAZORPAY_API?: string;
    ENABLE_NOTIFICATIONS_API?: string;
    OAUTH_REDIRECT_SCHEME?: string;
    APP_LINK_DOMAIN?: string;
    [key: string]: string | undefined;
  }
  export const Config: NativeConfig;
  export default Config;
}

declare module 'react-native-razorpay' {
  export interface RazorpayOptions {
    key: string;
    amount: number | string;
    currency: string;
    name: string;
    description?: string;
    image?: string;
    order_id?: string;
    prefill?: {
      email?: string;
      contact?: string;
      name?: string;
    };
    notes?: Record<string, string>;
    theme?: { color?: string };
  }
  export interface RazorpaySuccessResponse {
    razorpay_payment_id: string;
    razorpay_order_id?: string;
    razorpay_signature?: string;
  }
  export interface RazorpayErrorResponse {
    code?: number | string;
    description?: string;
    error?: {
      code?: string;
      description?: string;
      source?: string;
      step?: string;
      reason?: string;
      metadata?: Record<string, unknown>;
    };
  }
  const RazorpayCheckout: {
    open(options: RazorpayOptions): Promise<RazorpaySuccessResponse>;
  };
  export default RazorpayCheckout;
}

declare module 'react-native-linear-gradient' {
  import type { ComponentType } from 'react';
  import type { ViewProps } from 'react-native';
  export interface LinearGradientProps extends ViewProps {
    colors: string[];
    start?: { x: number; y: number };
    end?: { x: number; y: number };
    locations?: number[];
    useAngle?: boolean;
    angle?: number;
  }
  const LinearGradient: ComponentType<LinearGradientProps>;
  export default LinearGradient;
}

declare module '*.png' {
  const value: number;
  export default value;
}

declare module '*.jpg' {
  const value: number;
  export default value;
}

declare module '*.jpeg' {
  const value: number;
  export default value;
}
