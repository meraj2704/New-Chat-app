import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


// {
//   "version": 2,
//   "builds": [
//     {
//       "src": "package.json",
//       "use": "@vercel/next"
//     }
//   ],
//   "buildCommand": "prisma generate && next build",
//   "installCommand": "npm install",
//   "functions": {
//     "api/socket.js": {
//       "maxDuration": 30
//     }
//   },
//   "env": {
//     "DATABASE_URL": "@database_url"
//   }
// }