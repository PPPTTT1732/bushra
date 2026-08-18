import { z } from 'zod';

// Senegal phone number regex (matches 70, 75, 76, 77, 78 numbers with or without +221 or 00221)
const senegalPhoneRegex = /^(?:(?:\+|00)221)?\s*(7[05678]\d{7}|3[03]\d{7}|\d{9})$/;

/**
 * Clean phone helper (removes spaces, dashes, parentheses)
 */
export function cleanPhoneNumber(phone: string): string {
  return phone.replace(/[\s\-\(\)\.]/g, '');
}

/**
 * 1. CHECKOUT ORDER SCHEMA
 */
export const checkoutSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, 'Le prénom doit contenir au moins 2 caractères')
    .max(50, 'Le prénom est trop long (maximum 50 caractères)'),
  lastName: z
    .string()
    .trim()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(50, 'Le nom est trop long (maximum 50 caractères)'),
  phone: z
    .string()
    .trim()
    .refine((val) => {
      const clean = cleanPhoneNumber(val);
      return clean.length >= 8 && senegalPhoneRegex.test(clean);
    }, 'Numéro de téléphone sénégalais invalide (ex: +221 77 123 45 67 ou 77 123 45 67)'),
  email: z
    .string()
    .trim()
    .email('Adresse email invalide')
    .optional()
    .or(z.literal('')),
  address: z
    .string()
    .trim()
    .min(5, "Veuillez préciser votre adresse de livraison (quartier, rue, repère...)")
    .max(200, "L'adresse est trop longue"),
  city: z
    .string()
    .trim()
    .min(2, 'Veuillez sélectionner une ville valide'),
  region: z.string().trim().optional().or(z.literal('')),
  paymentMethod: z.enum(['cash_on_delivery', 'wave', 'orange_money']),
  notes: z.string().trim().max(500, 'Les notes ne peuvent pas dépasser 500 caractères').optional().or(z.literal('')),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive('Identifiant produit invalide'),
        variantId: z.number().int().positive().nullable().optional(),
        quantity: z.number().int().positive('La quantité doit être supérieure à 0'),
      })
    )
    .min(1, 'Votre panier est vide'),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;

/**
 * 2. TRACKING SCHEMAS
 */
export const trackByNumberSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .min(3, 'Le numéro de commande doit contenir au moins 3 caractères')
    .max(40, 'Numéro de commande trop long'),
});

export const trackOrderNumberSchema = trackByNumberSchema;

export const trackByPhoneSchema = z.object({
  phone: z
    .string()
    .trim()
    .refine((val) => {
      const clean = cleanPhoneNumber(val);
      return clean.length >= 7;
    }, 'Veuillez saisir un numéro de téléphone valide (ex: 77 123 45 67)'),
});

export const trackPhoneSchema = trackByPhoneSchema;

/**
 * 3. CONTACT & VIP RDV SCHEMA
 */
export const contactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, 'Le nom complet doit contenir au moins 3 caractères')
    .max(80, 'Le nom est trop long'),
  phone: z
    .string()
    .trim()
    .refine((val) => {
      const clean = cleanPhoneNumber(val);
      return clean.length >= 8;
    }, 'Veuillez renseigner un numéro de téléphone ou WhatsApp valide (ex: 77 123 45 67)'),
  email: z
    .string()
    .trim()
    .email('Format de courriel invalide')
    .optional()
    .or(z.literal('')),
  subject: z
    .string()
    .trim()
    .min(2, "Veuillez préciser l'objet de votre demande")
    .max(100, 'Objet trop long'),
  message: z
    .string()
    .trim()
    .min(8, 'Votre message doit comporter au moins 8 caractères pour être traité avec soin')
    .max(2000, 'Message trop long (maximum 2000 caractères)'),
  preferredContact: z.enum(['WhatsApp', 'Appel Téléphonique', 'Email']).default('WhatsApp'),
  showroom: z.string().optional().or(z.literal('')),
  rdvDate: z.string().optional().or(z.literal('')),
  rdvTime: z.string().optional().or(z.literal('')),
});

export type ContactFormData = z.infer<typeof contactSchema>;

/**
 * 4. AUTH & CLIENT ACCOUNT SCHEMAS
 */
export const authLoginSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(7, 'Le numéro de téléphone est trop court'),
  pin: z
    .string()
    .regex(/^\d{4}$/, 'Le code secret doit comporter exactement 4 chiffres'),
});

export const authRegisterSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Le nom doit comporter au moins 2 caractères')
    .max(60, 'Nom trop long'),
  phone: z
    .string()
    .trim()
    .refine((val) => {
      const clean = cleanPhoneNumber(val);
      return clean.length >= 8 && senegalPhoneRegex.test(clean);
    }, 'Veuillez saisir un numéro de téléphone sénégalais valide (ex: 77 171 90 13)'),
  pin: z
    .string()
    .regex(/^\d{4}$/, 'Le code secret doit comporter exactement 4 chiffres numériques'),
});

/**
 * 5. ADMIN LOGIN SCHEMA
 */
export const adminLoginSchema = z.object({
  phoneOrEmail: z
    .string()
    .trim()
    .min(3, "Veuillez renseigner votre identifiant d'administrateur"),
  pinOrPassword: z
    .string()
    .trim()
    .min(3, 'Le mot de passe ou code est obligatoire'),
});

/**
 * 6. PRODUCT CREATION/UPDATE SCHEMA
 */
export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Le nom du produit doit contenir au moins 3 caractères')
    .max(120, 'Nom de produit trop long'),
  category_id: z.coerce.number().positive('Veuillez sélectionner une catégorie'),
  price: z.coerce.number().positive('Le prix doit être supérieur à 0'),
  compare_price: z.coerce.number().positive().optional().nullable(),
  stock: z.coerce.number().int().min(0, 'Le stock ne peut pas être négatif').default(10),
  tagline: z.string().trim().max(150).optional().or(z.literal('')),
  notes: z.string().trim().max(200).optional().or(z.literal('')),
  description: z.string().trim().min(10, 'La description doit comporter au moins 10 caractères'),
});

/**
 * Helper to validate data against any Zod schema and return clean errors object
 */
export function validateWithZod<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: Record<string, string>; firstError: string } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }

  const errors: Record<string, string> = {};
  let firstError = 'Veuillez vérifier les informations saisies.';

  for (const issue of result.error.issues) {
    const path = issue.path.join('.') || 'form';
    if (!errors[path]) {
      errors[path] = issue.message;
    }
    if (firstError === 'Veuillez vérifier les informations saisies.') {
      firstError = issue.message;
    }
  }

  return { success: false, errors, firstError };
}
