import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

// React Native ortamında atob her zaman garanti olmadığı için bağımsız bir base64 çözücü kullanılır
function base64Decode(input: string): string {
  let str = input.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';

  let output = '';
  let buffer = 0;
  let bits = 0;

  for (const char of str) {
    if (char === '=') break;
    const index = BASE64_CHARS.indexOf(char);
    if (index === -1) continue;
    buffer = (buffer << 6) | index;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      output += String.fromCharCode((buffer >> bits) & 0xff);
    }
  }
  return output;
}

// JWT'nin payload (2. parça) kısmını çözer; AuthService.GenerateJwtToken içindeki "id"/"username" claim'lerini okumak için kullanılır
export function decodeJwt(token: string): any | null {
  try {
    const payloadSegment = token.split('.')[1];
    if (!payloadSegment) return null;
    const decoded = base64Decode(payloadSegment);
    const json = decodeURIComponent(
      decoded
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export async function getAuthToken(): Promise<string | null> {
  return AsyncStorage.getItem('authToken');
}

// Giriş yapmış kullanıcının LensLore.API veritabanındaki Id'sini (Guid string) döner; giriş yoksa null
export async function getCurrentUserId(): Promise<string | null> {
  const token = await getAuthToken();
  if (!token) return null;
  const payload = decodeJwt(token);
  return payload?.id ?? null;
}

export async function logout(): Promise<void> {
  await AsyncStorage.removeItem('authToken');
}
