/* eslint-env jest */
jest.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map();
  return {
    __esModule: true,
    default: {
      getItem: jest.fn((key) => Promise.resolve(store.has(key) ? store.get(key) : null)),
      setItem: jest.fn((key, val) => {
        store.set(key, val);
        return Promise.resolve();
      }),
      removeItem: jest.fn((key) => {
        store.delete(key);
        return Promise.resolve();
      }),
      multiRemove: jest.fn((keys) => {
        keys.forEach((k) => store.delete(k));
        return Promise.resolve();
      }),
      clear: jest.fn(() => {
        store.clear();
        return Promise.resolve();
      }),
    },
  };
});

jest.mock('react-native-keychain', () => {
  const vault = new Map();
  return {
    ACCESSIBLE: { WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'AccessibleWhenUnlockedThisDeviceOnly' },
    setGenericPassword: jest.fn((username, password, opts) => {
      vault.set(opts?.service || 'default', { username, password });
      return Promise.resolve({ service: opts?.service || 'default', storage: 'mock' });
    }),
    getGenericPassword: jest.fn((opts) => {
      const val = vault.get(opts?.service || 'default');
      return Promise.resolve(val ? { username: val.username, password: val.password, service: opts?.service || 'default' } : false);
    }),
    resetGenericPassword: jest.fn((opts) => {
      vault.delete(opts?.service || 'default');
      return Promise.resolve(true);
    }),
  };
});

jest.mock('react-native-config', () => ({
  __esModule: true,
  default: {
    API_BASE_URL: 'https://api-qa.techguild.in',
    RAZORPAY_KEY_ID: 'rzp_test_mock',
    ENABLE_RAZORPAY_API: 'true',
    ENABLE_NOTIFICATIONS_API: 'true',
    OAUTH_REDIRECT_SCHEME: 'techguild',
    APP_LINK_DOMAIN: 'techguild.in',
  },
}));

jest.mock('react-native-bootsplash', () => ({
  __esModule: true,
  default: {
    hide: jest.fn(() => Promise.resolve()),
    isVisible: jest.fn(() => Promise.resolve(false)),
  },
}));

jest.mock('react-native-inappbrowser-reborn', () => ({
  InAppBrowser: {
    isAvailable: jest.fn(() => Promise.resolve(true)),
    openAuth: jest.fn(() => Promise.resolve({ type: 'cancel' })),
    open: jest.fn(() => Promise.resolve({ type: 'cancel' })),
    close: jest.fn(),
  },
}));

jest.mock('react-native-razorpay', () => ({
  __esModule: true,
  default: {
    open: jest.fn(() =>
      Promise.resolve({
        razorpay_payment_id: 'pay_mock_123',
        razorpay_order_id: 'order_mock_123',
        razorpay_signature: 'sig_mock_123',
      }),
    ),
  },
}));

jest.mock('react-native-linear-gradient', () => {
  const React = require('react');
  const { View } = require('react-native');
  return ({ children, ...props }) => React.createElement(View, props, children);
});

jest.mock('react-native-blob-util', () => ({
  __esModule: true,
  default: {
    fs: {
      dirs: { CacheDir: '/mock/cache', DocumentDir: '/mock/docs' },
      writeFile: jest.fn(() => Promise.resolve()),
    },
  },
}));

jest.mock('react-native-share', () => ({
  __esModule: true,
  default: {
    open: jest.fn(() => Promise.resolve({ success: true })),
  },
}));

jest.mock('@react-native-clipboard/clipboard', () => ({
  __esModule: true,
  default: {
    setString: jest.fn(),
    getString: jest.fn(() => Promise.resolve('')),
  },
}));

jest.mock('react-native-image-picker', () => ({
  launchCamera: jest.fn(() => Promise.resolve({ didCancel: true })),
  launchImageLibrary: jest.fn(() => Promise.resolve({ didCancel: true })),
}));

jest.mock('@react-native-documents/picker', () => ({
  pick: jest.fn(() => Promise.reject({ code: 'OPERATION_CANCELED' })),
  types: { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', images: 'image/*' },
  isErrorWithCode: jest.fn((e) => Boolean(e && typeof e === 'object' && 'code' in e)),
  errorCodes: { OPERATION_CANCELED: 'OPERATION_CANCELED' },
}));

jest.mock('lucide-react-native', () => {
  const React = require('react');
  const { View } = require('react-native');
  return new Proxy(
    {},
    {
      get: (_target, prop) => {
        if (prop === '__esModule') {
          return true;
        }
        return (props) => React.createElement(View, { testID: `icon-${String(prop)}`, ...props });
      },
    },
  );
});

jest.mock('react-native-svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  return new Proxy(
    { __esModule: true, default: (props) => React.createElement(View, props) },
    {
      get: (target, prop) =>
        prop in target
          ? target[prop]
          : (props) => React.createElement(View, props),
    },
  );
});
