import { InitCatalog1798300884984 } from './1798300884984-InitCatalog.js';
import { AddLabProgress1798306341859 } from './1798306341859-AddLabProgress.js';
import { AddAccountsAndLog1798568333857 } from './1798568333857-AddAccountsAndLog.js';
import { AddLoginLimits1798569677690 } from './1798569677690-AddLoginLimits.js';
import { AddTrialEntries1798571816839 } from './1798571816839-AddTrialEntries.js';
import { AddGoogleAccounts1798572940800 } from './1798572940800-AddGoogleAccounts.js';

import { AddClasses1798573855560 } from './1798573855560-AddClasses.js';

/** Theo thứ tự thời gian; migration mới sinh ra phải được thêm vào đây */
export const MIGRATIONS = [InitCatalog1798300884984, AddLabProgress1798306341859, AddAccountsAndLog1798568333857, AddLoginLimits1798569677690, AddTrialEntries1798571816839, AddGoogleAccounts1798572940800, AddClasses1798573855560];
