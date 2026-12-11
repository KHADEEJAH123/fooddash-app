@echo off
echo Setting up FoodDash database...
cd /d "%~dp0.."
npx prisma migrate dev --name init
npx prisma db seed
echo Database setup complete!
pause
