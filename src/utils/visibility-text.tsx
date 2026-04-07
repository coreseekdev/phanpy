import { msg } from '@lingui/core/macro';

const visibilityText: Record<string, ReturnType<typeof msg>> = {
  public: msg`Public`,
  local: msg`Local`,
  unlisted: msg`Quiet public`,
  private: msg`Followers`,
  direct: msg`Private mention`,
};

export default visibilityText;
