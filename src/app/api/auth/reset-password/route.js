import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateResetToken, getTokenExpiration } from '@/lib/password-reset';

export async function POST(request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'El email es requerido' },
        { status: 400 }
      );
    }

    // Buscar usuario por email
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    // Por seguridad, siempre retornar éxito aunque el usuario no exista
    // Esto previene enumeración de usuarios
    if (!user) {
      return NextResponse.json({
        message: 'Si el email existe, recibirás un enlace para restablecer tu contraseña.',
      });
    }

    // Generar token y fecha de expiración
    const resetToken = generateResetToken();
    const expirationDate = getTokenExpiration();

    // Guardar token en la base de datos
    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken: resetToken,
        resetPasswordExpires: expirationDate,
      },
    });

    // En desarrollo, mostrar el token en consola
    if (process.env.NODE_ENV === 'development') {
      console.log('========================================');
      console.log('TOKEN DE RESET DE CONTRASEÑA (DESARROLLO)');
      console.log('========================================');
      console.log(`Email: ${user.email}`);
      console.log(`Token: ${resetToken}`);
      console.log(`URL: http://localhost:3000/reset-password/${resetToken}`);
      console.log('========================================');
    }

    // TODO: En producción, enviar email con el token usando Resend
    // const resetUrl = `${process.env.NEXTAUTH_URL}/reset-password/${resetToken}`;
    // await sendPasswordResetEmail(user.email, resetUrl);

    return NextResponse.json({
      message: 'Si el email existe, recibirás un enlace para restablecer tu contraseña.',
    });
  } catch (error) {
    console.error('Error en reset-password:', error);
    return NextResponse.json(
      { error: 'Ocurrió un error al procesar la solicitud' },
      { status: 500 }
    );
  }
}



