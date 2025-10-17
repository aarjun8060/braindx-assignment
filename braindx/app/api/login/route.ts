import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { LS_KEY } from '@/constants';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const response = await fetch(`${API_BASE_URL}/api/v1/userapp/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (data && data.status === 'SUCCESS') {
      // Set cookie with the token
      const cookieStore = await cookies();
      await cookieStore.set(LS_KEY.auth_token, data.data.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 days
        path: '/',
      });

      return NextResponse.json({
        status: 'SUCCESS',
        message: 'Login successful',
        data: {
          user: data.data,
          token: data.data.token
        }
      });
    } else {
      return NextResponse.json({
        status: 'ERROR',
        message: data.message || 'Login failed'
      }, { status: 400 });
    }
  } catch (error) {
    console.error('Login API error:', error);
    return NextResponse.json({
      status: 'ERROR',
      message: 'Internal server error'
    }, { status: 500 });
  }
}
