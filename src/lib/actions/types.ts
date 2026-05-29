export type ActionResult =
  | { success: true }
  | { success: false; error: string };

export function actionError(message: string): ActionResult {
  return { success: false, error: message };
}
