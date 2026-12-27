import React from 'react'
import { Pressable, Text } from 'react-native'
import type { GestureResponderEvent, StyleProp, TextStyle, ViewStyle } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { PraaniTheme } from '../../constants/HomeStudioTheme'

const PATHS: Record<string, string> = {
  'arrow-forward': 'M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z',
  'share-outline':
    'M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z',
  'body-outline':
    'M13 2.5C13 3.33 12.33 4 11.5 4S10 3.33 10 2.5 10.67 1 11.5 1 13 1.67 13 2.5zM16 12l-1-5.5-2.5 1.5L11 12H9v-2l1-3-2-3h3l1 2 1-2h3l-2 3 1 3v2h-1z',
  calendar:
    'M19 3h-1V1h-2v2H8V1H6v2H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm0 16H5V8h14v11zM7 10h5v5H7z',
  'checkmark-circle':
    'M12 2a10 10 0 100 20 10 10 0 000-20zm-1.8 14.2L6 12l1.4-1.4 2.8 2.8 6.4-6.4L18 8.4l-7.8 7.8z',
  checkmark: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z',
  'checkmark-done-outline':
    'M18 7l-1.41-1.41-6.34 6.34 1.41 1.41L18 7zm4.24-1.41L11.66 16.17 7.48 12l-1.41 1.41L11.66 19l12-12-1.42-1.41z',
  'chevron-back': 'M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z',
  'chevron-down': 'M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z',
  'chevron-up': 'M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z',
  'chevron-forward': 'M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z',
  'chevron-right': 'M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z',
  close:
    'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  stop: 'M6 6h12v12H6z',
  'cloud-download-outline':
    'M19.35 10.04A7.49 7.49 0 005.52 8.69 5.994 5.994 0 006 20h13a5 5 0 00.35-9.96zM13 12v4h3l-4 4-4-4h3v-4h2z',
  'delete-outline': 'M16 9v10H8V9h8m-1.5-6h-5l-1 1H5v2h14V4h-3.5l-1-1z',
  download: 'M5 20h14v-2H5m14-9h-4V3H9v6H5l7 7 7-7z',
  'download-outline': 'M19 9h-4V3H9v6H5l7 7 7-7zm-14 9v2h14v-2H5z',
  'leaf-outline':
    'M17 8C8 8 5 13 5 17c0 2.2 1.8 4 4 4 4 0 9-3 9-12V8h-1zm-7.5 10A2.5 2.5 0 017 15.5c0-.7.3-1.6.9-2.5 1.1 2.1 2.8 3.8 5 5-.9.6-1.8 1-3.4 1z',
  'trash-outline': 'M16 9v10H8V9h8m-1.5-6h-5l-1 1H5v2h14V4h-3.5l-1-1z',
  'shield-checkmark-outline':
    'M12 2l7 3v6c0 5-3.4 9.7-7 11-3.6-1.3-7-6-7-11V5l7-3zm-1 13l5-5-1.4-1.4-3.6 3.6-1.6-1.6L8 12l3 3z',
  'bulb-outline':
    'M9 21h6v-1H9v1zm3-19a7 7 0 00-4 12.7V17a1 1 0 001 1h6a1 1 0 001-1v-2.3A7 7 0 0012 2zm2 11.9V16h-4v-2.1A5 5 0 1114 13.9z',
  'ellipse-outline': 'M12 2a10 10 0 100 20 10 10 0 000-20zm0 18a8 8 0 110-16 8 8 0 010 16z',
  flame:
    'M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14a8 8 0 0016 0c0-5.39-2.59-10.2-6.5-13.33z',
  'heart-outline':
    'M16.5 3c-1.74 0-3.41.81-4.5 2.09A5.99 5.99 0 007.5 3 5.5 5.5 0 002 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5A5.5 5.5 0 0016.5 3z',
  heart:
    'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5A5.5 5.5 0 017.5 3c1.74 0 3.41.81 4.5 2.09A5.99 5.99 0 0116.5 3 5.5 5.5 0 0122 8.5c0 3.78-3.4 6.86-8.55 11.54z',
  'information-circle-outline':
    'M12 2a10 10 0 100 20 10 10 0 000-20zm0 18a8 8 0 110-16 8 8 0 010 16zM11 7h2v2h-2V7zm0 4h2v6h-2v-6z',
  'lock-closed':
    'M18 8h-1V6a5 5 0 00-10 0v2H6a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V10a2 2 0 00-2-2zM9 6a3 3 0 116 0v2H9V6z',
  'moon-outline': 'M9.37 5.51A7 7 0 0016.49 12a7.5 7.5 0 01-9.98 6.98A8 8 0 019.37 5.51z',
  pause: 'M6 19h4V5H6v14zm8-14v14h4V5h-4z',
  'pause-circle-filled': 'M12 2a10 10 0 100 20 10 10 0 000-20zM9 8h2v8H9zm4 0h2v8h-2z',
  play: 'M8 5v14l11-7z',
  'play-arrow': 'M8 5v14l11-7z',
  'play-circle-filled': 'M12 2a10 10 0 100 20 10 10 0 000-20zm-2 14.5v-9l6 4.5-6 4.5z',
  refresh:
    'M17.65 6.35A8 8 0 004 12a8 8 0 0015.73 2h-2.08A6 6 0 116 12a6 6 0 0110.24-4.24L13 11h7V4l-2.35 2.35z',
  'skip-next': 'M6 18l8.5-6L6 6v12zm10-12v12h2V6h-2z',
  'skip-previous': 'M16 6L7.5 12 16 18V6zM6 6h2v12H6z',
  'sunny-outline':
    'M12 18a6 6 0 100-12 6 6 0 000 12zm0-16h1v3h-1V2zm0 17h1v3h-1v-3zM2 11h3v1H2v-1zm17 0h3v1h-3v-1z',
  'timer-outline': 'M15 1H9v2h6V1zm-3 4a8 8 0 100 16 8 8 0 000-16zm1 9h-4V8h2v4h2v2z',
  'medal-outline':
    'M17 3h-3l-2 4-2-4H7l3 6v3.1A4 4 0 1014 12V9l3-6zm-5 15a2 2 0 110-4 2 2 0 010 4z',
  'star-outline':
    'M22 9.24l-7.19-.62L12 2 9.19 8.62 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.64-7.03L22 9.24zM12 14.9l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 5.6l1.7 4.03 4.38.38-3.32 2.88 1 4.28L12 14.9z',
  'book-outline':
    'M18 2H8a3 3 0 00-3 3v14a3 3 0 013-3h10a2 2 0 012 2V4a2 2 0 00-2-2zm0 13H8a5 5 0 00-1 .1V5a1 1 0 011-1h10v11z',
  'water-outline':
    'M12 2.7C12 2.7 6 9.3 6 14a6 6 0 0012 0c0-4.7-6-11.3-6-11.3zM12 18a4 4 0 01-4-4c0-2.2 2.4-5.6 4-7.7 1.6 2.1 4 5.5 4 7.7a4 4 0 01-4 4z',
  'create-outline':
    'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
  'flame-outline':
    'M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14a8 8 0 0016 0c0-5.39-2.59-10.2-6.5-13.33z',
  'calendar-outline':
    'M19 3h-1V1h-2v2H8V1H6v2H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm0 16H5V8h14v11z',
  'play-circle-outline': 'M12 2a10 10 0 100 20 10 10 0 000-20zm-2 14.5v-9l6 4.5-6 4.5z',
  'videocam-outline':
    'M17 10.5V7a2 2 0 00-2-2H4a2 2 0 00-2 2v10a2 2 0 002 2h11a2 2 0 002-2v-3.5l4 4v-11l-4 4zM15 17H4V7h11v10z',
  'hourglass-outline':
    'M6 2v6c0 2.2 1.8 4 4 4-2.2 0-4 1.8-4 4v6h12v-6c0-2.2-1.8-4-4-4 2.2 0 4-1.8 4-4V2H6zm10 2v3a2 2 0 01-2 2h-4a2 2 0 01-2-2V4h8zm-8 16v-3a2 2 0 012-2h4a2 2 0 012 2v3H8z',
  'home-outline': 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
  home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
  'musical-notes-outline': 'M12 3v10.55A4 4 0 1014 17V7h4V3h-6zm-2 14a2 2 0 11-2-2 2 2 0 012 2z',
  'musical-notes': 'M12 3v10.55A4 4 0 1014 17V7h4V3h-6zm-2 14a2 2 0 11-2-2 2 2 0 012 2z',
  'volume-high-outline':
    // Speaker + sound waves (outline weight)
    'M5 9v6h3.2L13 20.2V3.8L8.2 9H5zm10.1 1.05a2.85 2.85 0 010 3.9l1.25 1.25a4.6 4.6 0 000-6.4l-1.25 1.25zM15.1 5.7l1.3-1.3a7.5 7.5 0 010 15.2l-1.3-1.3a5.7 5.7 0 000-12.6z',
  'volume-high':
    // Speaker + sound waves (filled) — Sound tab
    'M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z',
  'volume-mute':
    'M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z',
  add: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
  remove: 'M19 13H5v-2h14v2z',
  'stats-chart-outline':
    // Three rounded bars, short → tall — Progress tab
    'M4.8 20V14.2A1.6 1.6 0 0 0 8 14.2V20H4.8zm5.6 0V9.2A1.6 1.6 0 0 0 13.6 9.2V20h-3.2zM16 20V5.2A1.6 1.6 0 0 0 19.2 5.2V20H16z',
  'stats-chart':
    // Three rounded bars, short → tall — Progress tab active
    'M4.2 20V13.6A2 2 0 0 0 8.2 13.6V20H4.2zm5.8 0V8.4A2 2 0 0 0 14 8.4V20h-4zm5.8 0V4.6A2 2 0 0 0 19.8 4.6V20h-4z',
  'person-outline':
    'M12 12a4 4 0 100-8 4 4 0 000 8zm0 2c-3.31 0-6 2.02-6 4.5V20h12v-1.5c0-2.48-2.69-4.5-6-4.5z',
  'log-out-outline':
    'M10 17l1.41-1.41L8.83 13H21v-2H8.83l2.58-2.59L10 7l-5 5 5 5zM3 19h8v2H3a2 2 0 01-2-2V5a2 2 0 012-2h8v2H3v14z',
  person:
    'M12 12a4 4 0 100-8 4 4 0 000 8zm0 2c-3.31 0-6 2.02-6 4.5V20h12v-1.5c0-2.48-2.69-4.5-6-4.5z',
  'pulse-outline': 'M3 13h2l3-7 4 14 3-7h5v2h-4l-3 7-4-14-3 7H3v-2z',
  'walk-outline':
    // Material directions_walk — clear walking person
    'M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM9.8 8.9 7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3C14.8 12 16.8 13 19 13v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1L6 8.3V13h2V9.6l1.8-.7',
  walk: 'M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM9.8 8.9 7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3C14.8 12 16.8 13 19 13v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1L6 8.3V13h2V9.6l1.8-.7',
  'briefcase-outline':
    'M10 4h4a2 2 0 012 2v2h4v12H4V8h4V6a2 2 0 012-2zm2 0v2h-2V6zm-8 6v8h16v-8H4z',
  'refresh-outline':
    'M17.65 6.35A7.96 7.96 0 0012 4a8 8 0 108 8h-2a6 6 0 11-6-6c0-1.66.67-3.16 1.76-4.24L15 9h6V3l-2.35 2.35z',
  'search-outline':
    'M15.5 14h-.79l-.28-.27A6.5 6.5 0 1014 15.5l.27.28v.79L20 21.5 21.5 20l-6-6zM10 15a5 5 0 110-10 5 5 0 010 10z',
  search:
    'M15.5 14h-.79l-.28-.27A6.5 6.5 0 1014 15.5l.27.28v.79L20 21.5 21.5 20l-6-6zM10 15a5 5 0 110-10 5 5 0 010 10z',
  'settings-outline':
    'M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 00.12-.64l-1.92-3.32a.5.5 0 00-.6-.22l-2.39.96a7.03 7.03 0 00-1.63-.94l-.36-2.54A.5.5 0 0013.9 2h-3.8a.5.5 0 00-.49.42l-.36 2.54c-.58.23-1.12.54-1.63.94l-2.39-.96a.5.5 0 00-.6.22L2.71 8.48a.5.5 0 00.12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 00-.12.64l1.92 3.32c.13.22.39.31.6.22l2.39-.96c.51.4 1.05.71 1.63.94l.36 2.54c.04.24.25.42.49.42h3.8c.24 0 .45-.18.49-.42l.36-2.54c.58-.23 1.12-.54 1.63-.94l2.39.96c.22.09.47 0 .6-.22l1.92-3.32a.5.5 0 00-.12-.64l-2.03-1.58zM12 15.5A3.5 3.5 0 1112 8a3.5 3.5 0 010 7.5z',
  'help-circle-outline':
    'M12 2a10 10 0 100 20 10 10 0 000-20zm1 17h-2v-2h2v2zm2.1-7.25l-.9.92c-.72.73-1.2 1.33-1.2 2.33h-2v-.5c0-1 .48-1.9 1.2-2.62l1.24-1.26A1.99 1.99 0 0012 7a2 2 0 00-2 2H8a4 4 0 118 0c0 .88-.36 1.68-.9 2.25z',
  'headset-outline':
    'M12 1a9 9 0 00-9 9v7a3 3 0 003 3h3v-8H6v-2a6 6 0 1112 0v2h-3v8h3a3 3 0 003-3v-7a9 9 0 00-9-9z',
  'apps-outline': 'M4 4h7v7H4V4zm9 0h7v7h-7V4zM4 13h7v7H4v-7zm9 0h7v7h-7v-7z',
  'time-outline': 'M12 2a10 10 0 100 20 10 10 0 000-20zm1 11h5v-2h-3V7h-2v6z',
  trophy:
    'M19 5h-2V3H7v2H5a2 2 0 00-2 2v1a5 5 0 004.42 4.95A5 5 0 0011 15.9V19H7v2h10v-2h-4v-3.1a5 5 0 003.58-3.95A5 5 0 0021 8V7a2 2 0 00-2-2z',
  sparkles:
    'M12 2L14.5 8.5L21 11L14.5 13.5L12 20L9.5 13.5L3 11L9.5 8.5L12 2zm6 13.5l1.25 3.25L22.5 20l-3.25 1.25L18 24.5l-1.25-3.25L13.5 20l3.25-1.25L18 15.5zm-12-14L7.25 4.75L10.5 6L7.25 7.25L6 10.5L4.75 7.25L1.5 6l3.25-1.25L6 1.5z',
  sparkle: 'M12 2L14.5 8.5L21 11L14.5 13.5L12 20L9.5 13.5L3 11L9.5 8.5L12 2z',
  lightning: 'M7 2v11h3v9l7-12h-4l4-8z',
  'compass-outline':
    'M12 2a10 10 0 100 20 10 10 0 000-20zm0 18a8 8 0 110-16 8 8 0 010 16zm2.83-11.83l-2.12 4.95-4.95 2.12 2.12-4.95 4.95-2.12z',
  'mail-outline':
    'M20 4H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V6a2 2 0 00-2-2zm0 14H4V8l8 5 8-5v10zm-8-7L4 6h16l-8 5z',
  'phone-portrait-outline':
    'M17 1H7a2 2 0 00-2 2v18a2 2 0 002 2h10a2 2 0 002-2V3a2 2 0 00-2-2zm0 18H7V5h10v14z',
  compass:
    'M12 2a10 10 0 100 20 10 10 0 000-20zm0 18a8 8 0 110-16 8 8 0 010 16zm2.83-11.83l-2.12 4.95-4.95 2.12 2.12-4.95 4.95-2.12z',
  'replay-10':
    'M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z',
  'forward-10':
    'M12 5V1l5 5-5 5V7c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6h2c0 4.42-3.58 8-8 8s-8-3.58-8-8 3.58-8 8-8z',
  'phone-landscape':
    'M1.01 7L1 17c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2H3c-1.1 0-1.99.9-1.99 2zM19 7v10H5V7h14z',
  'expand-outline':
    'M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z',
  'contract-outline':
    'M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z',
}

const TEXT_FALLBACK: Record<string, string> = {
  hearto: '♡',
}

export type IconName = keyof typeof PATHS | keyof typeof TEXT_FALLBACK | string

type Props = {
  name: IconName
  size?: number
  color?: string
  style?: StyleProp<ViewStyle | TextStyle>
  onPress?: (event: GestureResponderEvent) => void
  accessibilityLabel?: string
}

const OUTLINE_ICONS = new Set([
  'information-circle-outline',
  'ellipse-outline',
  'help-circle-outline',
])

export function Icon({
  name,
  size = 24,
  color = PraaniTheme.sub,
  style,
  onPress,
  accessibilityLabel,
}: Props) {
  const path = PATHS[name]
  const fillRule = OUTLINE_ICONS.has(name) ? 'evenodd' : 'nonzero'
  const content = path ? (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={style as StyleProp<ViewStyle>}>
      <Path d={path} fill={color} fillRule={fillRule} />
    </Svg>
  ) : (
    <Text
      style={[
        { fontSize: Math.max(12, size - 2), color, textAlign: 'center' },
        style as StyleProp<TextStyle>,
      ]}
    >
      {TEXT_FALLBACK[name] ?? '•'}
    </Text>
  )

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
      >
        {content}
      </Pressable>
    )
  }

  return content
}
