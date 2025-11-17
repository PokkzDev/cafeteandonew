const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...');

  // Crear roles
  console.log('📝 Creando roles...');
  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: {},
    create: {
      name: 'admin',
      description: 'Administrador con acceso completo al sistema',
    },
  });

  const clientRole = await prisma.role.upsert({
    where: { name: 'client' },
    update: {},
    create: {
      name: 'client',
      description: 'Cliente estándar del sistema',
    },
  });

  console.log('✅ Roles creados:', { admin: adminRole.name, client: clientRole.name });

  // Crear permisos
  console.log('📝 Creando permisos...');
  const permissions = [
    { name: 'users.read', description: 'Leer usuarios' },
    { name: 'users.write', description: 'Crear y editar usuarios' },
    { name: 'users.delete', description: 'Eliminar usuarios' },
    { name: 'cafes.read', description: 'Leer cafeterías' },
    { name: 'cafes.write', description: 'Crear y editar cafeterías' },
    { name: 'cafes.delete', description: 'Eliminar cafeterías' },
    { name: 'dashboard.access', description: 'Acceder al dashboard' },
    { name: 'admin.access', description: 'Acceso al panel de administración' },
  ];

  const createdPermissions = [];
  for (const perm of permissions) {
    const permission = await prisma.permission.upsert({
      where: { name: perm.name },
      update: {},
      create: perm,
    });
    createdPermissions.push(permission);
  }

  console.log(`✅ ${createdPermissions.length} permisos creados`);

  // Asignar permisos a roles
  console.log('📝 Asignando permisos a roles...');

  // Admin tiene todos los permisos
  for (const permission of createdPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: adminRole.id,
        permissionId: permission.id,
      },
    });
  }

  // Client tiene permisos básicos
  const clientPermissions = ['cafes.read', 'cafes.write', 'dashboard.access'];
  for (const permName of clientPermissions) {
    const permission = createdPermissions.find((p) => p.name === permName);
    if (permission) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: clientRole.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: clientRole.id,
          permissionId: permission.id,
        },
      });
    }
  }

  console.log('✅ Permisos asignados a roles');

  // Crear usuarios
  console.log('📝 Creando usuarios...');

  // Hashear contraseñas
  const adminPassword = await bcrypt.hash('Asdf1234', 10);
  const clientPassword = await bcrypt.hash('Asdf1234', 10);

  // Usuario Admin
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@cafeteando.com' },
    update: {
      password: adminPassword,
      roleId: adminRole.id,
    },
    create: {
      email: 'admin@cafeteando.com',
      password: adminPassword,
      roleId: adminRole.id,
      subscriptionStatus: 'active',
    },
  });

  // Usuario Client
  const clientUser = await prisma.user.upsert({
    where: { email: 'client@cafeteando.com' },
    update: {
      password: clientPassword,
      roleId: clientRole.id,
    },
    create: {
      email: 'client@cafeteando.com',
      password: clientPassword,
      roleId: clientRole.id,
      subscriptionStatus: 'trial',
    },
  });

  console.log('✅ Usuarios creados:');
  console.log('   👤 Admin:', adminUser.email);
  console.log('   👤 Client:', clientUser.email);
  console.log('');
  console.log('🔑 Credenciales de acceso:');
  console.log('   Admin:');
  console.log('     Email: admin@cafeteando.com');
  console.log('     Password: Asdf1234');
  console.log('');
  console.log('   Client:');
  console.log('     Email: client@cafeteando.com');
  console.log('     Password: Asdf1234');
  console.log('');
  console.log('✨ Seed completado exitosamente!');
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
