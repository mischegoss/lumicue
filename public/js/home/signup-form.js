/* The "Let us know" form. */
import { saveSignup } from './save-signup.js';

const byId = (id) => document.getElementById(id);
const form = byId('signup-form');
const email = byId('email');
const button = byId('signup-button');
const errorMessage = byId('signup-error');

const LOOKS_LIKE_EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function startSignupForm() {
  form.addEventListener('submit', submit);
  email.addEventListener('input', () => email.removeAttribute('aria-invalid'));
}

async function submit(event) {
  event.preventDefault();
  errorMessage.textContent = '';

  // People cannot see the "website" box. If it is filled in, a spam bot did it.
  if (byId('website').value) return showThanks();

  const address = email.value.trim();
  if (!LOOKS_LIKE_EMAIL.test(address)) {
    email.setAttribute('aria-invalid', 'true');
    errorMessage.textContent = 'Please enter your email, like name@example.com.';
    email.focus();
    return;
  }

  setSending(true);
  try {
    await saveSignup({ email: address, notes: collectNotes() });
    showThanks();
  } catch (error) {
    console.error('Signup failed:', error);
    errorMessage.textContent = 'That didn’t send. Your answers are still here. Please try again in a minute.';
    setSending(false);
  }
}

/** Puts both answers into one note, and skips any left blank. */
function collectNotes() {
  const answers = [
    ['Bugging me', byId('bugging-you').value.trim()],
    ['Next game', byId('next-game').value.trim()],
  ];
  return answers
    .filter(([, answer]) => answer)
    .map(([question, answer]) => `${question}: ${answer}`)
    .join('\n');
}

function setSending(isSending) {
  button.disabled = isSending;
  button.textContent = isSending ? 'Sending…' : 'Let us know';
}

function showThanks() {
  byId('signup-questions').hidden = true;
  byId('signup-thanks').hidden = false;
  byId('signup-thanks').focus();
}
