//contactMeForm.jsx
import { useId, useState } from "react";
import axios from "axios";
import { logApiError } from "@/shared/api/safeLog";
import { isPortfolioWidgetsA11yEnabled } from "@/shared/config/portfolioWidgetsA11y";

export default function ContactMeForm({
  onSuccess,
  portfolioId,
  portfolioType,
  ownerEmail,
  ownerName,
  onClose,
  titleId,
}) {
  const widgetsA11y = isPortfolioWidgetsA11yEnabled();
  const nameId = useId();
  const emailId = useId();
  const messageId = useId();

  const initialFormState = {
    name: "",
    email: "",
    message: "",
    portfolioId: portfolioId,
    portfolioType: portfolioType,
    ownerEmail: ownerEmail,
    ownerName: ownerName,
  };
  const [formData, setFormData] = useState(initialFormState);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${import.meta.env.VITE_BACKEND_API}/api/contact`, formData);
      if (onSuccess) onSuccess();
      setFormData(initialFormState);
      if (onClose) onClose();
    } catch (err) {
      logApiError(err, "Failed to send message");
    }
  };

  const titleProps = widgetsA11y && titleId ? { id: titleId } : {};

  return (
    <>
      <h3 className="text-xl font-semibold text-gray-800 mb-6" {...titleProps}>
        Contact Me
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            className="block text-sm font-medium text-gray-700 mb-1"
            {...(widgetsA11y ? { htmlFor: nameId } : {})}
          >
            Name
          </label>
          <input
            type="text"
            name="name"
            id={widgetsA11y ? nameId : undefined}
            autoComplete={widgetsA11y ? "name" : undefined}
            value={formData.name}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            required
          />
        </div>
        <div>
          <label
            className="block text-sm font-medium text-gray-700 mb-1"
            {...(widgetsA11y ? { htmlFor: emailId } : {})}
          >
            Email
          </label>
          <input
            type="email"
            name="email"
            id={widgetsA11y ? emailId : undefined}
            autoComplete={widgetsA11y ? "email" : undefined}
            value={formData.email}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            required
          />
        </div>
        <div>
          <label
            className="block text-sm font-medium text-gray-700 mb-1"
            {...(widgetsA11y ? { htmlFor: messageId } : {})}
          >
            Message
          </label>
          <textarea
            name="message"
            id={widgetsA11y ? messageId : undefined}
            value={formData.message}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full py-2 px-4 rounded-md font-medium text-white bg-blue-600 hover:bg-blue-700 cursor-pointer"
        >
          Send Message
        </button>
      </form>
    </>
  );
}