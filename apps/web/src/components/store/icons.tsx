import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

const base = { "aria-hidden": true, overflow: "visible" } as const;

export const ChevronIcon = (p: P) => (
  <svg viewBox="0 0 20 20" {...base} {...p}>
    <path d="M 0 0 L 8 8 L 16 0" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" stroke="currentColor" transform="translate(2 7)" />
  </svg>
);

export const SearchIcon = (p: P) => (
  <svg viewBox="0 0 20 20" {...base} {...p}>
    <g fill="none" transform="translate(2 2)"><path d="M 3.892 3.892 L 0 0" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" stroke="currentColor" transform="translate(12.108 12.108)" /><path d="M 0 7.175 C 0 3.212 3.212 0 7.175 0 C 11.137 0 14.35 3.212 14.35 7.175 C 14.35 11.137 11.137 14.35 7.175 14.35 C 3.212 14.35 0 11.137 0 7.175 Z" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" stroke="currentColor" /></g>
  </svg>
);

export const UserIcon = (p: P) => (
  <svg viewBox="0 0 20 20" {...base} {...p}>
    <g fill="none" transform="translate(2.11 1)"><path d="M 0 5 C 0 2.239 2.239 0 5 0 C 7.761 0 10 2.239 10 5 C 10 7.761 7.761 10 5 10 C 2.239 10 0 7.761 0 5 Z" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" stroke="currentColor" transform="translate(3 0)" /><path d="M 16 8 C 16 3.582 12.418 0 8 0 C 3.582 0 0 3.582 0 8" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" stroke="currentColor" transform="translate(0 10)" /></g>
  </svg>
);

export const HeartIcon = (p: P) => (
  <svg viewBox="0 0 20 20" {...base} {...p}>
    <path d="M 0 4.863 C 0 2.855 1.264 1.054 3.178 0.336 C 5.093 -0.383 7.262 0.129 8.632 1.622 C 8.727 1.722 8.86 1.779 9 1.779 C 9.139 1.779 9.273 1.722 9.368 1.622 C 10.734 0.119 12.908 -0.4 14.827 0.321 C 16.746 1.041 18.01 2.85 18 4.863 C 18 6.881 16.65 8.389 15.3 9.711 L 10.357 14.395 C 10.018 14.776 9.528 14.997 9.011 15 C 8.494 15.003 8.001 14.789 7.657 14.411 L 2.7 9.711 C 1.35 8.389 0 6.89 0 4.863" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" stroke="currentColor" transform="translate(1 2.49)" />
  </svg>
);

export const CartIcon = (p: P) => (
  <svg viewBox="0 0 20 20" {...base} {...p}>
    <g fill="none" transform="translate(1 1.02)"><path d="M 0 0.9 C 0 0.403 0.402 0 0.898 0 C 1.394 0 1.796 0.403 1.796 0.9 C 1.796 1.397 1.394 1.8 0.898 1.8 C 0.402 1.8 0 1.397 0 0.9 Z" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" stroke="currentColor" transform="translate(4.491 16.2)" /><path d="M 0 0.9 C 0 0.403 0.402 0 0.898 0 C 1.394 0 1.796 0.403 1.796 0.9 C 1.796 1.397 1.394 1.8 0.898 1.8 C 0.402 1.8 0 1.397 0 0.9 Z" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" stroke="currentColor" transform="translate(14.371 16.2)" /><path d="M 0 0 L 1.796 0 L 4.186 11.178 C 4.366 12.022 5.12 12.619 5.982 12.6 L 14.766 12.6 C 15.609 12.599 16.337 12.011 16.518 11.187 L 18 4.5 L 2.757 4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" stroke="currentColor" /></g>
  </svg>
);

export const MinusIcon = (p: P) => (
  <svg viewBox="0 0 20 20" {...base} {...p}>
    <path d="M 0 0 L 16 0" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" stroke="currentColor" transform="translate(2 10)" />
  </svg>
);

export const PlusIcon = (p: P) => (
  <svg viewBox="0 0 20 20" {...base} {...p}>
    <path d="M 0 8 L 16 8 M 8 0 L 8 16" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" stroke="currentColor" transform="translate(2 2)" />
  </svg>
);

export const RulerIcon = (p: P) => (
  <svg viewBox="0 0 20 20" {...base} {...p}>
    <path d="M 15.436 10.637 C 15.797 10.997 16 11.487 16 11.997 C 16 12.507 15.797 12.996 15.436 13.356 L 13.356 15.436 C 12.996 15.797 12.507 16 11.997 16 C 11.487 16 10.997 15.797 10.637 15.436 L 0.561 5.359 C -0.187 4.607 -0.187 3.392 0.561 2.64 L 2.64 0.561 C 3.392 -0.187 4.607 -0.187 5.359 0.561 Z M 9.998 8.398 L 11.597 6.799 M 7.598 5.999 L 9.198 4.4 M 5.199 3.6 L 6.799 2.001 M 12.397 10.797 L 13.996 9.198" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" stroke="currentColor" transform="translate(1.994 2.007)" />
  </svg>
);

export const TruckIcon = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="M 12 14 L 12 2 C 12 0.895 11.105 0 10 0 L 2 0 C 0.895 0 0 0.895 0 2 L 0 13 C 0 13.552 0.448 14 1 14 L 3 14" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" stroke="currentColor" transform="translate(2 4)" /><path d="M 6 0 L 0 0" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" stroke="currentColor" transform="translate(9 18)" /><path d="M 5 10 L 7 10 C 7.552 10 8 9.552 8 9 L 8 5.35 C 8 5.123 7.922 4.903 7.78 4.726 L 4.3 0.376 C 4.111 0.139 3.824 0 3.52 0 L 0 0" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" stroke="currentColor" transform="translate(14 8)" /><path d="M 0 2 C 0 0.895 0.895 0 2 0 C 3.105 0 4 0.895 4 2 C 4 3.105 3.105 4 2 4 C 0.895 4 0 3.105 0 2 Z" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" stroke="currentColor" transform="translate(15 16)" /><path d="M 0 2 C 0 0.895 0.895 0 2 0 C 3.105 0 4 0.895 4 2 C 4 3.105 3.105 4 2 4 C 0.895 4 0 3.105 0 2 Z" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" stroke="currentColor" transform="translate(5 16)" />
  </svg>
);

export const LeafIcon = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="M 7.022 18 C 3.381 18.011 0.339 15.229 0.026 11.602 C -0.287 7.975 2.233 4.713 5.822 4.1 C 11.522 3 13.022 2.48 15.022 0 C 16.022 2 17.022 4.18 17.022 8 C 17.022 13.5 12.242 18 7.022 18 Z" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" stroke="currentColor" transform="translate(3.978 2)" /><path d="M 0 9 C 0 6 1.85 3.64 5.08 3 C 7.5 2.52 10 1 11 0" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" stroke="currentColor" transform="translate(2 12)" />
  </svg>
);

export const ReturnsIcon = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="M 5 10 L 0 5 L 5 0" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" stroke="currentColor" transform="translate(4 4)" /><path d="M 0 0 L 10.5 0 C 13.538 0 16 2.462 16 5.5 C 16 8.538 13.538 11 10.5 11 L 7 11" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" stroke="currentColor" transform="translate(4 9)" />
  </svg>
);

export const ShieldIcon = (p: P) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="M 16 10.997 C 16 15.997 12.5 18.497 8.34 19.947 C 8.122 20.021 7.886 20.017 7.67 19.937 C 3.5 18.497 0 15.997 0 10.997 L 0 3.997 C 0 3.445 0.448 2.997 1 2.997 C 3 2.997 5.5 1.797 7.24 0.277 C 7.678 -0.097 8.322 -0.097 8.76 0.277 C 10.51 1.807 13 2.997 15 2.997 C 15.552 2.997 16 3.445 16 3.997 Z" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" stroke="currentColor" transform="translate(4 2.003)" /><path d="M 0 2 L 2 4 L 6 0" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" stroke="currentColor" transform="translate(9 10)" />
  </svg>
);

export const ArrowIcon = (p: P) => (
  <svg viewBox="0 0 20 20" {...base} {...p}>
    <path d="M 0 0 L 14 0 L 14 14 M 0 14 L 14 0" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" stroke="currentColor" transform="translate(3 3)" />
  </svg>
);

export const StarIcon = (p: P) => (
  <svg viewBox="0 0 20 20" {...base} {...p}>
    <path d="M 7.621 0.232 C 7.692 0.09 7.84 0 8.001 0 C 8.162 0 8.309 0.09 8.381 0.232 L 10.229 3.912 C 10.476 4.404 10.953 4.745 11.504 4.824 L 15.637 5.419 C 15.797 5.442 15.929 5.552 15.979 5.702 C 16.029 5.853 15.988 6.019 15.872 6.13 L 12.883 8.991 C 12.483 9.374 12.301 9.927 12.395 10.468 L 13.1 14.511 C 13.128 14.668 13.063 14.827 12.932 14.92 C 12.801 15.014 12.627 15.026 12.484 14.951 L 8.789 13.042 C 8.295 12.786 7.705 12.786 7.211 13.042 L 3.518 14.951 C 3.375 15.026 3.201 15.013 3.07 14.92 C 2.939 14.826 2.874 14.667 2.902 14.511 L 3.607 10.469 C 3.701 9.927 3.518 9.375 3.118 8.991 L 0.129 6.131 C 0.013 6.02 -0.029 5.854 0.021 5.702 C 0.071 5.551 0.204 5.44 0.365 5.418 L 4.496 4.824 C 5.049 4.745 5.526 4.404 5.774 3.912 Z" fill="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" stroke="currentColor" transform="translate(2 2)" />
  </svg>
);


export const AsteriskIcon = (p: P) => (
  <svg viewBox="0 0 21 22" {...base} {...p}>
    <path d="M 9.726 0.053 C 10.49 -0.049 12.162 -0.06 12.7 0.548 C 12.927 1.243 12.19 7.205 11.989 8.239 C 12.728 7.888 13.228 7.471 13.889 6.999 C 14.722 6.413 15.547 5.816 16.364 5.207 C 17.385 4.445 18.606 3.172 19.57 4.754 C 20.2 5.788 20.873 6.517 20.676 7.798 C 20.039 8.264 19.136 8.573 18.411 8.917 C 16.871 9.647 15.205 10.281 13.672 10.998 C 15.019 11.648 16.381 12.268 17.755 12.858 C 18.378 13.13 20.533 13.909 20.708 14.483 C 20.966 15.328 19.435 17.924 18.542 18.128 C 18.046 18.24 16.484 16.88 16.02 16.599 C 14.681 15.629 13.319 14.624 11.928 13.677 C 12.209 14.514 12.253 15.789 12.363 16.701 C 12.485 17.724 12.605 18.768 12.71 19.792 C 12.745 20.137 12.858 21.362 12.639 21.592 C 12.402 21.842 11.622 21.944 11.267 21.961 L 11.209 21.965 C 10.372 22.01 8.95 22.105 8.305 21.527 C 8.13 21.205 8.292 19.999 8.345 19.597 C 8.607 17.618 8.653 15.59 9.013 13.628 C 7.778 14.477 6.562 15.577 5.298 16.389 C 4.719 16.761 2.873 18.403 2.279 18.104 C 1.52 17.724 0.041 15.327 0.294 14.407 C 0.701 13.888 1.655 13.563 2.256 13.3 L 4.288 12.397 C 5.17 12.01 6.528 11.343 7.378 11.046 C 5.304 10.029 3.153 9.24 1.08 8.226 C 0.846 8.111 0.362 7.841 0.306 7.578 C 0.161 6.89 0.609 6.128 0.937 5.549 C 2.349 3 3.031 4.047 4.978 5.44 L 8.983 8.318 C 8.97 8.248 8.959 8.177 8.95 8.107 C 8.615 5.784 8.441 3.29 8.211 0.946 C 8.139 0.202 9.16 0.106 9.726 0.053 Z" fill="currentColor" />
  </svg>
);

export const AsteriskBigIcon = (p: P) => (
  <svg viewBox="0 0 53 57" {...base} {...p}>
    <path d="M 24.493 0.136 C 26.471 -0.127 30.801 -0.155 32.193 1.421 C 32.779 3.22 30.873 18.667 30.351 21.346 C 32.265 20.437 33.559 19.355 35.27 18.134 C 37.427 16.615 39.563 15.068 41.678 13.491 C 44.322 11.517 47.482 8.218 49.978 12.316 C 51.61 14.995 53.351 16.885 52.842 20.205 C 51.192 21.412 48.853 22.213 46.978 23.103 C 42.991 24.996 38.678 26.636 34.708 28.496 C 38.196 30.179 41.721 31.785 45.279 33.314 C 46.891 34.018 52.47 36.036 52.925 37.524 C 53.593 39.713 49.629 46.441 47.317 46.967 C 46.033 47.258 41.99 43.735 40.789 43.006 C 37.322 40.495 33.795 37.891 30.193 35.437 C 30.92 37.604 31.034 40.907 31.319 43.272 C 31.637 45.921 31.947 48.626 32.218 51.279 C 32.309 52.172 32.601 55.346 32.036 55.943 C 31.422 56.59 29.401 56.854 28.482 56.9 L 28.331 56.91 C 26.167 57.026 22.485 57.272 20.815 55.775 C 20.361 54.941 20.78 51.817 20.918 50.773 C 21.597 45.645 21.714 40.393 22.648 35.309 C 19.451 37.507 16.301 40.358 13.03 42.462 C 11.531 43.427 6.752 47.68 5.214 46.907 C 3.25 45.921 -0.579 39.71 0.074 37.327 C 1.129 35.982 3.599 35.141 5.155 34.46 L 10.415 32.12 C 12.697 31.116 16.214 29.39 18.415 28.618 C 13.045 25.984 7.476 23.94 2.109 21.312 C 1.505 21.016 0.25 20.315 0.106 19.634 C -0.27 17.851 0.891 15.878 1.739 14.377 C 5.396 7.772 7.162 10.486 12.202 14.095 L 22.569 21.551 C 22.537 21.369 22.509 21.187 22.483 21.004 C 21.618 14.987 21.167 8.524 20.572 2.45 C 20.383 0.524 23.029 0.276 24.493 0.136 Z" fill="currentColor" />
  </svg>
);

export const InstagramIcon = (p: P) => (
  <svg viewBox="0 0 38.021 38.013" {...base} {...p}>
    <path d="M 19.015 9.26 C 13.62 9.26 9.269 13.612 9.269 19.006 C 9.269 24.401 13.62 28.752 19.015 28.752 C 24.409 28.752 28.761 24.401 28.761 19.006 C 28.761 13.612 24.409 9.26 19.015 9.26 Z M 19.015 25.343 C 15.529 25.343 12.679 22.501 12.679 19.006 C 12.679 15.512 15.52 12.67 19.015 12.67 C 22.509 12.67 25.351 15.512 25.351 19.006 C 25.351 22.501 22.501 25.343 19.015 25.343 Z M 31.433 8.862 C 31.433 10.126 30.415 11.135 29.159 11.135 C 27.896 11.135 26.886 10.117 26.886 8.862 C 26.886 7.606 27.904 6.589 29.159 6.589 C 30.415 6.589 31.433 7.606 31.433 8.862 Z M 37.888 11.169 C 37.743 8.124 37.048 5.426 34.817 3.204 C 32.595 0.982 29.897 0.286 26.852 0.134 C 23.714 -0.045 14.307 -0.045 11.169 0.134 C 8.132 0.278 5.435 0.973 3.204 3.196 C 0.973 5.418 0.286 8.115 0.134 11.16 C -0.045 14.299 -0.045 23.705 0.134 26.844 C 0.278 29.889 0.973 32.586 3.204 34.809 C 5.435 37.031 8.124 37.726 11.169 37.879 C 14.307 38.057 23.714 38.057 26.852 37.879 C 29.897 37.735 32.595 37.039 34.817 34.809 C 37.039 32.586 37.735 29.889 37.888 26.844 C 38.066 23.705 38.066 14.307 37.888 11.169 Z M 33.833 30.211 C 33.172 31.874 31.891 33.155 30.22 33.825 C 27.718 34.817 21.78 34.588 19.015 34.588 C 16.25 34.588 10.304 34.809 7.81 33.825 C 6.147 33.163 4.867 31.882 4.197 30.211 C 3.204 27.709 3.433 21.772 3.433 19.006 C 3.433 16.241 3.213 10.295 4.197 7.801 C 4.858 6.139 6.139 4.858 7.81 4.188 C 10.312 3.196 16.25 3.425 19.015 3.425 C 21.78 3.425 27.726 3.204 30.22 4.188 C 31.882 4.85 33.163 6.13 33.833 7.801 C 34.826 10.304 34.597 16.241 34.597 19.006 C 34.597 21.772 34.826 27.718 33.833 30.211 Z" fill="currentColor" />
  </svg>
);

export const FilterIcon = (p: P) => (
  <svg viewBox="0 0 14.998 14.167" {...base} {...p}>
    <path d="M 6 12.675 C 6 12.958 6.16 13.216 6.414 13.343 L 7.914 14.088 C 8.147 14.204 8.423 14.191 8.644 14.056 C 8.865 13.92 9 13.679 9 13.421 L 9 8.202 C 9 7.832 9.138 7.476 9.387 7.202 L 14.805 1.245 C 15.003 1.027 15.054 0.713 14.934 0.444 C 14.814 0.174 14.546 0.001 14.25 0 L 0.75 0 C 0.453 0 0.185 0.174 0.065 0.443 C -0.056 0.712 -0.005 1.026 0.193 1.245 L 5.612 7.202 C 5.861 7.476 6 7.832 6 8.202 Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SubmitIcon = (p: P) => (
  <svg viewBox="0 0 8.3 8.3" {...base} {...p}>
    <path d="M 0.19 7.19 C -0.063 7.444 -0.063 7.856 0.19 8.11 C 0.444 8.363 0.856 8.363 1.11 8.11 L 0.65 7.65 Z M 8.3 0.65 C 8.3 0.291 8.009 0 7.65 0 L 1.8 0 C 1.441 0 1.15 0.291 1.15 0.65 C 1.15 1.009 1.441 1.3 1.8 1.3 L 7 1.3 L 7 6.5 C 7 6.859 7.291 7.15 7.65 7.15 C 8.009 7.15 8.3 6.859 8.3 6.5 Z M 0.65 7.65 L 1.11 8.11 L 8.11 1.11 L 7.65 0.65 L 7.19 0.19 L 0.19 7.19 Z" fill="currentColor" />
  </svg>
);

export const CloseIcon = (p: P) => (
  <svg viewBox="0 0 20 20" {...base} {...p}>
    <path d="M3 3 L17 17 M17 3 L3 17" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const GlobeIcon = (p: P) => (
  <svg viewBox="0 0 20 20" {...base} {...p}>
    <path d="M10 2a8 8 0 1 0 0 16a8 8 0 1 0 0-16ZM2.4 10h15.2M10 2c2.2 2.2 3.2 5 3.2 8s-1 5.8-3.2 8c-2.2-2.2-3.2-5-3.2-8s1-5.8 3.2-8Z" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" stroke="currentColor" />
  </svg>
);
