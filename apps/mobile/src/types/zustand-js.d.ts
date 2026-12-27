// The stores import these exact files because the package's default web build uses import.meta.
declare module 'zustand/index.js' {
  export * from 'zustand';
}
declare module 'zustand/middleware.js' {
  export * from 'zustand/middleware';
}
