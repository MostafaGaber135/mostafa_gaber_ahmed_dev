/** Keeps words such as "full-time" and "role-based" on one line. */
export const whole = (text: string) => text.split(/(\w+-\w+)/).map((part, i) => (i % 2 ? <span className="whole" key={i}>{part}</span> : part));
