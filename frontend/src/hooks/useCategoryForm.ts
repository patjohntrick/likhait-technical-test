import { useState } from "react";

interface UseCategoryFormProps {
  initialData?: string;
  onSubmit: (name: string) => Promise<void>;
  onSuccess?: (message: string) => void;
  onError?: (message: string) => void;
}

interface CategoryFormData {
  name: string;
}

interface CategoryFormErrors extends Partial<CategoryFormData> {
  submit?: string;
}

export function useCategoryForm({
  initialData,
  onSubmit,
  onSuccess,
  onError,
}: UseCategoryFormProps) {
  const [formData, setFormData] = useState<CategoryFormData>({
    name: initialData || "",
  });

  const [errors, setErrors] = useState<CategoryFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field: keyof CategoryFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (errors[field] || errors.submit) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        delete newErrors.submit;
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: CategoryFormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Category name is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(formData.name);

      setFormData({
        name: "",
      });

      setErrors({});

      // Call success callback if provided
      onSuccess?.("Category saved successfully!");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to save category";
      setErrors({ submit: errorMessage });

      // Call error callback if provided
      onError?.(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: initialData || "",
    });
    setErrors({});
  };

  return {
    formData,
    errors,
    isSubmitting,
    handleChange,
    handleSubmit,
    resetForm,
  };
}
