# MongoDB Atlas Setup Guide (2025)

## Paso 1: Crear Cuenta y Cluster

1. **Ve a [MongoDB Atlas](https://cloud.mongodb.com/)**
2. **Crea una cuenta gratuita** o inicia sesión
3. **Crea un nuevo proyecto** llamado "GoldenCity Demo"
4. **Crea un cluster gratuito:**
   - Selecciona "M0 Sandbox" (gratuito)
   - Región: Selecciona la más cercana a tu ubicación
   - Nombre del cluster: `goldencity-cluster`

## Paso 2: Configurar Acceso de Red

1. **En el panel de Atlas, ve a "Network Access"**
2. **Añade tu IP actual:**
   - Haz clic en "ADD IP ADDRESS"
   - Selecciona "ADD CURRENT IP ADDRESS"
   - O añade `0.0.0.0/0` para permitir acceso desde cualquier IP (solo para desarrollo)

## Paso 3: Crear Usuario de Base de Datos

1. **Ve a "Database Access"**
2. **Crea un nuevo usuario:**
   - Username: `goldencity-admin`
   - Password: `GoldenCity2025!`
   - Rol: `Atlas admin` o `readWriteAnyDatabase`

## Paso 4: Obtener String de Conexión

1. **Ve a "Databases"**
2. **Haz clic en "Connect" en tu cluster**
3. **Selecciona "Connect your application"**
4. **Copia el connection string** que debería verse así:
   ```
   mongodb+srv://goldencity-admin:GoldenCity2025!@goldencity-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority&appName=goldencity-cluster
   ```

## Paso 5: Actualizar .env

Reemplaza el MONGO_URI en tu archivo `.env` con el nuevo string de conexión:

```env
MONGO_URI=mongodb+srv://goldencity-admin:GoldenCity2025!@goldencity-cluster.xxxxx.mongodb.net/goldencity-notes?retryWrites=true&w=majority&appName=goldencity-cluster
```

**IMPORTANTE:** Reemplaza `xxxxx` con el ID real de tu cluster.

## Verificación

Después de configurar, deberías ver estos logs al iniciar el servidor:
```
✅ [DATABASE] MongoDB Atlas Connected: goldencity-cluster-shard-00-00.xxxxx.mongodb.net
📊 [DATABASE] Database: goldencity-notes
🔗 [DATABASE] Connection state: 1
```

## Solución de Problemas

Si sigues teniendo problemas:

1. **Verifica que el cluster esté activo** (no pausado)
2. **Confirma que tu IP esté en la whitelist**
3. **Asegúrate de que el usuario tenga los permisos correctos**
4. **Verifica que no hay caracteres especiales mal codificados en la contraseña**
