// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

import {useState} from 'react';
import {useMediaQuery} from '@astryxdesign/core/hooks';
import {
  VStack,
  HStack,
  StackItem,
  Layout,
  LayoutContent,
  LayoutHeader,
  LayoutPanel,
} from '@astryxdesign/core/Layout';
import {Grid} from '@astryxdesign/core/Grid';
import {List, ListItem} from '@astryxdesign/core/List';
import {TabList, Tab} from '@astryxdesign/core/TabList';
import {Text, Heading} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Button} from '@astryxdesign/core/Button';
import {Divider} from '@astryxdesign/core/Divider';
import {CheckboxInput} from '@astryxdesign/core/CheckboxInput';
import {Switch} from '@astryxdesign/core/Switch';
import {Selector} from '@astryxdesign/core/Selector';
import {Badge} from '@astryxdesign/core/Badge';
import {Card} from '@astryxdesign/core/Card';
import {Typeahead} from '@astryxdesign/core/Typeahead';
import {MagnifyingGlassIcon} from '@heroicons/react/24/outline';
import type {SearchableItem, SearchSource} from '@astryxdesign/core/Typeahead';

const NAV_ITEMS = [
  'Profile',
  'Account',
  'Members',
  'Billing',
  'Invoices',
  'API',
];

interface SettingsSearchItem extends SearchableItem {
  nav: string;
}

const SETTINGS_ITEMS: SettingsSearchItem[] = [
  {id: '1', label: 'Username', nav: 'Profile'},
  {id: '2', label: 'First name', nav: 'Profile'},
  {id: '3', label: 'Last name', nav: 'Profile'},
  {id: '4', label: 'Email address', nav: 'Profile'},
  {id: '5', label: 'Change password', nav: 'Profile'},
  {id: '6', label: 'Data Export Access', nav: 'Profile'},
  {id: '7', label: 'Two-Factor Authentication', nav: 'Profile'},
  {id: '8', label: 'Workspace name & URL', nav: 'Account'},
  {id: '9', label: 'Language & timezone', nav: 'Account'},
  {id: '10', label: 'Email & push notifications', nav: 'Account'},
  {id: '11', label: 'Invite team member', nav: 'Members'},
  {id: '12', label: 'Member roles', nav: 'Members'},
  {id: '13', label: 'Subscription plan', nav: 'Billing'},
  {id: '14', label: 'Payment method', nav: 'Billing'},
  {id: '15', label: 'Billing history & invoices', nav: 'Invoices'},
  {id: '16', label: 'API keys & webhooks', nav: 'API'},
];

const settingsSearchSource: SearchSource<SettingsSearchItem> = {
  search: (query: string) =>
    SETTINGS_ITEMS.filter(item =>
      item.label.toLowerCase().includes(query.toLowerCase()),
    ),
  bootstrap: () => SETTINGS_ITEMS,
};

const LANGUAGE_OPTIONS = [
  {label: 'English (US)', value: 'en-US'},
  {label: 'Bahasa Indonesia', value: 'id-ID'},
  {label: 'Japanese', value: 'ja-JP'},
];

const TIMEZONE_OPTIONS = [
  {label: '(GMT+07:00) Jakarta', value: 'Asia/Jakarta'},
  {label: '(GMT+08:00) Singapore', value: 'Asia/Singapore'},
  {label: '(GMT+00:00) UTC', value: 'UTC'},
  {label: '(GMT-08:00) Pacific Time', value: 'America/Los_Angeles'},
];

const ROLE_OPTIONS = [
  {label: 'Admin', value: 'Admin'},
  {label: 'Editor', value: 'Editor'},
  {label: 'Viewer', value: 'Viewer'},
];

interface MemberRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'Active' | 'Pending';
}

const INITIAL_MEMBERS: MemberRow[] = [
  {
    id: 'm1',
    name: 'Septian Widaryanto',
    email: 'septian@widaryanto.com',
    role: 'Owner',
    status: 'Active',
  },
  {
    id: 'm2',
    name: 'Stephanie Nicol',
    email: 'stephanie_nicol@mail.com',
    role: 'Admin',
    status: 'Active',
  },
  {
    id: 'm3',
    name: 'Raka Pratama',
    email: 'raka@melaka.app',
    role: 'Editor',
    status: 'Active',
  },
  {
    id: 'm4',
    name: 'Nadia Putri',
    email: 'nadia@melaka.app',
    role: 'Viewer',
    status: 'Pending',
  },
];

const INVOICE_ROWS = [
  {
    id: 'INV-2026-10',
    date: 'Oct 1, 2026',
    plan: 'Pro Workspace (Monthly)',
    amount: '$24.00',
    status: 'Paid',
  },
  {
    id: 'INV-2026-09',
    date: 'Sep 1, 2026',
    plan: 'Pro Workspace (Monthly)',
    amount: '$24.00',
    status: 'Paid',
  },
  {
    id: 'INV-2026-08',
    date: 'Aug 1, 2026',
    plan: 'Pro Workspace (Monthly)',
    amount: '$24.00',
    status: 'Paid',
  },
  {
    id: 'INV-2026-07',
    date: 'Jul 1, 2026',
    plan: 'Starter Workspace',
    amount: '$12.00',
    status: 'Paid',
  },
];

interface ApiKeyRow {
  id: string;
  name: string;
  token: string;
  created: string;
  lastUsed: string;
}

const INITIAL_KEYS: ApiKeyRow[] = [
  {
    id: 'k1',
    name: 'Production server',
    token: 'wl_live_98a4...f31c',
    created: 'Sep 12, 2026',
    lastUsed: '2 minutes ago',
  },
  {
    id: 'k2',
    name: 'Staging preview',
    token: 'wl_test_41b0...882e',
    created: 'Aug 04, 2026',
    lastUsed: '3 days ago',
  },
];

export default function SettingsTemplate() {
  const isNarrow = useMediaQuery('(max-width: 768px)');
  const [activeNav, setActiveNav] = useState('Profile');
  const [searchValue, setSearchValue] = useState<SettingsSearchItem | null>(
    null,
  );

  // Profile state
  const [username, setUsername] = useState('nicol43');
  const [firstName, setFirstName] = useState('Stephanie');
  const [lastName, setLastName] = useState('Nicol');
  const [email, setEmail] = useState('stephanie_nicol@mail.com');
  const [currentPw, setCurrentPw] = useState('password123');
  const [newPw, setNewPw] = useState('password123');
  const [confirmPw, setConfirmPw] = useState('password123');
  const [dataExport, setDataExport] = useState(false);
  const [adminMembers, setAdminMembers] = useState(true);
  const [twoFactor, setTwoFactor] = useState(true);

  // Account state
  const [workspaceName, setWorkspaceName] = useState('W Labs Studio');
  const [workspaceSlug, setWorkspaceSlug] = useState('w-labs');
  const [language, setLanguage] = useState('en-US');
  const [timezone, setTimezone] = useState('Asia/Jakarta');
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [deployAlerts, setDeployAlerts] = useState(true);
  const [securityEmails, setSecurityEmails] = useState(true);

  // Members state
  const [members, setMembers] = useState<MemberRow[]>(INITIAL_MEMBERS);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Editor');

  // Billing state
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>(
    'monthly',
  );
  const [billingEmail, setBillingEmail] = useState('finance@widaryanto.com');
  const [autoTopup, setAutoTopup] = useState(false);

  // Invoices state
  const [invoiceRecipient, setInvoiceRecipient] = useState(
    'accounting@widaryanto.com',
  );
  const [taxId, setTaxId] = useState('NPWP-09.241.884.1-012.000');

  // API state
  const [apiKeys, setApiKeys] = useState<ApiKeyRow[]>(INITIAL_KEYS);
  const [newKeyName, setNewKeyName] = useState('');
  const [webhookUrl, setWebhookUrl] = useState(
    'https://lab.widaryanto.com/api/webhooks/astryx',
  );
  const [webhookActive, setWebhookActive] = useState(true);

  const handleSearchChange = (item: SettingsSearchItem | null) => {
    setSearchValue(item);
    if (item?.nav) {
      setActiveNav(item.nav);
    }
  };

  const handleInviteMember = () => {
    const trimmed = inviteEmail.trim();
    if (!trimmed) return;
    const localPart = trimmed.split('@')[0] || 'Member';
    const next: MemberRow = {
      id: `m-${Date.now()}`,
      name: localPart.charAt(0).toUpperCase() + localPart.slice(1),
      email: trimmed,
      role: inviteRole,
      status: 'Pending',
    };
    setMembers(prev => [next, ...prev]);
    setInviteEmail('');
  };

  const handleCreateKey = () => {
    const label = newKeyName.trim() || 'CLI token';
    const suffix = Math.random().toString(16).slice(2, 6);
    const next: ApiKeyRow = {
      id: `k-${Date.now()}`,
      name: label,
      token: `wl_live_${suffix}...9a0d`,
      created: 'Just now',
      lastUsed: 'Never',
    };
    setApiKeys(prev => [next, ...prev]);
    setNewKeyName('');
  };

  return (
    <Layout
      height="fill"
      contentWidth={1440}
      header={
        <LayoutHeader hasDivider>
          {isNarrow ? (
            <VStack gap={3}>
              <VStack gap={0.5}>
                <Heading level={2}>Settings</Heading>
                <Text type="supporting" color="secondary">
                  W Labs · Astryx settings template
                </Text>
              </VStack>
              <Typeahead
                label="Search"
                isLabelHidden
                placeholder="Search settings..."
                searchSource={settingsSearchSource}
                value={searchValue}
                onChange={handleSearchChange}
                hasEntriesOnFocus
                startIcon={MagnifyingGlassIcon}
                width="100%"
              />
            </VStack>
          ) : (
            <HStack vAlign="center">
              <StackItem size="fill">
                <VStack gap={1}>
                  <Heading level={1}>Settings</Heading>
                  <Text type="supporting">
                    W Labs page from the Astryx settings template. Portfolio lives
                    at <a href="https://widaryanto.com">widaryanto.com</a>.
                  </Text>
                </VStack>
              </StackItem>
              <Typeahead
                label="Search"
                isLabelHidden
                placeholder="Search settings..."
                searchSource={settingsSearchSource}
                value={searchValue}
                onChange={handleSearchChange}
                hasEntriesOnFocus
                startIcon={MagnifyingGlassIcon}
              />
            </HStack>
          )}
        </LayoutHeader>
      }
      start={
        isNarrow ? undefined : (
          <LayoutPanel hasDivider={false} width={260} padding={2}>
            <List density="balanced">
              {NAV_ITEMS.map(item => (
                <ListItem
                  key={item}
                  label={item}
                  isSelected={activeNav === item}
                  onClick={() => setActiveNav(item)}
                />
              ))}
            </List>
          </LayoutPanel>
        )
      }
      content={
        <LayoutContent padding={isNarrow ? 3 : 4}>
          <VStack gap={6}>
            {isNarrow && (
              <div style={{overflowX: 'auto', maxWidth: '100%'}}>
                <TabList value={activeNav} onChange={setActiveNav} layout="hug">
                  {NAV_ITEMS.map(item => (
                    <Tab key={item} value={item} label={item} />
                  ))}
                </TabList>
              </div>
            )}

            {activeNav === 'Profile' && (
              <VStack gap={6}>
                <Grid columns={{minWidth: 260}} gap={10}>
                  <VStack gap={1}>
                    <Heading level={3}>Basic information</Heading>
                    <Text type="supporting" color="secondary">
                      View and update your personal details and account
                      information.
                    </Text>
                  </VStack>
                  <VStack gap={4}>
                    <TextInput
                      label="Username"
                      value={username}
                      onChange={setUsername}
                    />
                    <TextInput
                      label="First name"
                      value={firstName}
                      onChange={setFirstName}
                    />
                    <TextInput
                      label="Last name"
                      value={lastName}
                      onChange={setLastName}
                    />
                    <TextInput
                      label="Email address"
                      value={email}
                      onChange={setEmail}
                    />
                    <HStack>
                      <Button label="Save" variant="primary" />
                    </HStack>
                  </VStack>
                </Grid>

                <Divider />

                <Grid columns={{minWidth: 260}} gap={10}>
                  <VStack gap={1}>
                    <Heading level={3}>Change password</Heading>
                    <Text type="supporting" color="secondary">
                      Update your password to keep your account secure.
                    </Text>
                  </VStack>
                  <VStack gap={4}>
                    <TextInput
                      label="Verify current password"
                      type="password"
                      value={currentPw}
                      onChange={setCurrentPw}
                    />
                    <TextInput
                      label="New password"
                      type="password"
                      value={newPw}
                      onChange={setNewPw}
                    />
                    <TextInput
                      label="Confirm password"
                      type="password"
                      value={confirmPw}
                      onChange={setConfirmPw}
                    />
                    <HStack>
                      <Button label="Save" variant="primary" />
                    </HStack>
                  </VStack>
                </Grid>

                <Divider />

                <Grid columns={{minWidth: 260}} gap={10}>
                  <VStack gap={1}>
                    <Heading level={3}>Advanced settings</Heading>
                    <Text type="supporting" color="secondary">
                      Configure detailed account preferences and security
                      options.
                    </Text>
                  </VStack>
                  <VStack gap={5}>
                    <CheckboxInput
                      label="Data Export Access"
                      description="Allow export of personal data and backups."
                      value={dataExport}
                      onChange={setDataExport}
                    />
                    <CheckboxInput
                      label="Allow Admin to Add Members"
                      description="Admins can invite and manage members."
                      value={adminMembers}
                      onChange={setAdminMembers}
                    />
                    <CheckboxInput
                      label="Enable Two-Factor Authentication"
                      description="Require 2FA for added account security."
                      value={twoFactor}
                      onChange={setTwoFactor}
                    />
                    <HStack>
                      <Button label="Save" variant="primary" />
                    </HStack>
                  </VStack>
                </Grid>
              </VStack>
            )}

            {activeNav === 'Account' && (
              <VStack gap={6}>
                <Grid columns={{minWidth: 260}} gap={10}>
                  <VStack gap={1}>
                    <Heading level={3}>Workspace identity</Heading>
                    <Text type="supporting" color="secondary">
                      Name and URL slug used across shared links and previews.
                    </Text>
                  </VStack>
                  <VStack gap={4}>
                    <TextInput
                      label="Workspace name"
                      value={workspaceName}
                      onChange={setWorkspaceName}
                    />
                    <TextInput
                      label="Workspace slug"
                      value={workspaceSlug}
                      onChange={setWorkspaceSlug}
                      description="lab.widaryanto.com/w-labs"
                    />
                    <HStack>
                      <Button label="Save workspace" variant="primary" />
                    </HStack>
                  </VStack>
                </Grid>

                <Divider />

                <Grid columns={{minWidth: 260}} gap={10}>
                  <VStack gap={1}>
                    <Heading level={3}>Regional preferences</Heading>
                    <Text type="supporting" color="secondary">
                      Display language and timestamp formatting across the lab.
                    </Text>
                  </VStack>
                  <VStack gap={4}>
                    <Selector
                      label="Language"
                      options={LANGUAGE_OPTIONS}
                      value={language}
                      onChange={setLanguage}
                    />
                    <Selector
                      label="Timezone"
                      options={TIMEZONE_OPTIONS}
                      value={timezone}
                      onChange={setTimezone}
                    />
                    <HStack>
                      <Button label="Update region" variant="primary" />
                    </HStack>
                  </VStack>
                </Grid>

                <Divider />

                <Grid columns={{minWidth: 260}} gap={10}>
                  <VStack gap={1}>
                    <Heading level={3}>Notifications</Heading>
                    <Text type="supporting" color="secondary">
                      Choose which activity sends email or Tailscale alerts.
                    </Text>
                  </VStack>
                  <VStack gap={4}>
                    <Switch
                      label="Weekly activity digest"
                      description="Summary of builds and component updates every Monday."
                      value={weeklyDigest}
                      onChange={setWeeklyDigest}
                      labelPosition="start"
                      labelSpacing="spread"
                      width="100%"
                    />
                    <Switch
                      label="Deploy status alerts"
                      description="Notify immediately when a VPS push succeeds or fails."
                      value={deployAlerts}
                      onChange={setDeployAlerts}
                      labelPosition="start"
                      labelSpacing="spread"
                      width="100%"
                    />
                    <Switch
                      label="Security & SSH advisories"
                      description="Alerts for new SSH logins and unattended upgrades."
                      value={securityEmails}
                      onChange={setSecurityEmails}
                      labelPosition="start"
                      labelSpacing="spread"
                      width="100%"
                    />
                  </VStack>
                </Grid>
              </VStack>
            )}

            {activeNav === 'Members' && (
              <VStack gap={6}>
                <Grid columns={{minWidth: 260}} gap={10}>
                  <VStack gap={1}>
                    <Heading level={3}>Invite member</Heading>
                    <Text type="supporting" color="secondary">
                      Grant collaborators access to this workspace and kit
                      previews.
                    </Text>
                  </VStack>
                  <VStack gap={4}>
                    <TextInput
                      label="Email address"
                      placeholder="colleague@company.com"
                      value={inviteEmail}
                      onChange={setInviteEmail}
                    />
                    <Selector
                      label="Role"
                      options={ROLE_OPTIONS}
                      value={inviteRole}
                      onChange={setInviteRole}
                    />
                    <HStack>
                      <Button
                        label="Send invite"
                        variant="primary"
                        onClick={handleInviteMember}
                      />
                    </HStack>
                  </VStack>
                </Grid>

                <Divider />

                <VStack gap={4}>
                  <HStack hAlign="between" vAlign="center">
                    <VStack gap={1}>
                      <Heading level={3}>Team directory</Heading>
                      <Text type="supporting" color="secondary">
                        {members.length} members in W Labs Studio
                      </Text>
                    </VStack>
                    <Badge variant="neutral" label={`${members.length} seats`} />
                  </HStack>

                  <VStack gap={3}>
                    {members.map(member => (
                      <Card key={member.id} padding={4}>
                        <HStack hAlign="between" vAlign="center" wrap="wrap" gap={3}>
                          <VStack gap={0.5}>
                            <HStack gap={2} vAlign="center">
                              <Text type="body" weight="semibold">
                                {member.name}
                              </Text>
                              <Badge
                                variant={
                                  member.status === 'Active'
                                    ? 'success'
                                    : 'warning'
                                }
                                label={member.status}
                              />
                            </HStack>
                            <Text type="supporting" color="secondary">
                              {member.email}
                            </Text>
                          </VStack>
                          <HStack gap={2} vAlign="center">
                            <Badge variant="purple" label={member.role} />
                            {member.role !== 'Owner' && (
                              <Button
                                label="Remove"
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  setMembers(prev =>
                                    prev.filter(m => m.id !== member.id),
                                  )
                                }
                              />
                            )}
                          </HStack>
                        </HStack>
                      </Card>
                    ))}
                  </VStack>
                </VStack>
              </VStack>
            )}

            {activeNav === 'Billing' && (
              <VStack gap={6}>
                <Grid columns={{minWidth: 260}} gap={10}>
                  <VStack gap={1}>
                    <Heading level={3}>Current plan</Heading>
                    <Text type="supporting" color="secondary">
                      Manage your workspace tier and compute quota.
                    </Text>
                  </VStack>
                  <Card padding={4}>
                    <VStack gap={4}>
                      <HStack hAlign="between" vAlign="center">
                        <VStack gap={0.5}>
                          <HStack gap={2} vAlign="center">
                            <Heading level={3}>Pro Workspace</Heading>
                            <Badge variant="success" label="Active" />
                          </HStack>
                          <Text type="supporting" color="secondary">
                            {billingCycle === 'monthly'
                              ? '$24 / month · renews Nov 1, 2026'
                              : '$240 / year · saves 2 months'}
                          </Text>
                        </VStack>
                        <Button
                          label={
                            billingCycle === 'monthly'
                              ? 'Switch to annual'
                              : 'Switch to monthly'
                          }
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            setBillingCycle(prev =>
                              prev === 'monthly' ? 'annual' : 'monthly',
                            )
                          }
                        />
                      </HStack>
                      <Divider />
                      <HStack hAlign="between" vAlign="center">
                        <Text type="supporting" color="secondary">
                          Included seats
                        </Text>
                        <Text type="body" weight="semibold">
                          4 of 10 used
                        </Text>
                      </HStack>
                      <HStack hAlign="between" vAlign="center">
                        <Text type="supporting" color="secondary">
                          Static deploys &amp; bandwidth
                        </Text>
                        <Text type="body" weight="semibold">
                          Unlimited
                        </Text>
                      </HStack>
                    </VStack>
                  </Card>
                </Grid>

                <Divider />

                <Grid columns={{minWidth: 260}} gap={10}>
                  <VStack gap={1}>
                    <Heading level={3}>Payment method</Heading>
                    <Text type="supporting" color="secondary">
                      Charges and receipts go to your billing contact.
                    </Text>
                  </VStack>
                  <VStack gap={4}>
                    <Card padding={4}>
                      <HStack hAlign="between" vAlign="center">
                        <VStack gap={0.5}>
                          <Text type="body" weight="semibold">
                            Visa ending in 4242
                          </Text>
                          <Text type="supporting" color="secondary">
                            Expires 08 / 2029 · Default card
                          </Text>
                        </VStack>
                        <Badge variant="neutral" label="Default" />
                      </HStack>
                    </Card>
                    <TextInput
                      label="Billing email"
                      value={billingEmail}
                      onChange={setBillingEmail}
                    />
                    <Switch
                      label="Auto-reload build credits"
                      description="Add $20 when monthly preview build minutes drop below 10%."
                      value={autoTopup}
                      onChange={setAutoTopup}
                      labelPosition="start"
                      labelSpacing="spread"
                      width="100%"
                    />
                    <HStack>
                      <Button label="Save billing settings" variant="primary" />
                    </HStack>
                  </VStack>
                </Grid>
              </VStack>
            )}

            {activeNav === 'Invoices' && (
              <VStack gap={6}>
                <Grid columns={{minWidth: 260}} gap={10}>
                  <VStack gap={1}>
                    <Heading level={3}>Invoice details</Heading>
                    <Text type="supporting" color="secondary">
                      Shown on PDF receipts for tax and reimbursement.
                    </Text>
                  </VStack>
                  <VStack gap={4}>
                    <TextInput
                      label="Recipient email"
                      value={invoiceRecipient}
                      onChange={setInvoiceRecipient}
                    />
                    <TextInput
                      label="Tax ID / NPWP"
                      value={taxId}
                      onChange={setTaxId}
                    />
                    <HStack>
                      <Button label="Save invoice info" variant="primary" />
                    </HStack>
                  </VStack>
                </Grid>

                <Divider />

                <VStack gap={4}>
                  <Heading level={3}>Billing history</Heading>
                  <VStack gap={3}>
                    {INVOICE_ROWS.map(inv => (
                      <Card key={inv.id} padding={4}>
                        <HStack hAlign="between" vAlign="center" wrap="wrap" gap={3}>
                          <VStack gap={0.5}>
                            <HStack gap={2} vAlign="center">
                              <Text type="body" weight="semibold">
                                {inv.id}
                              </Text>
                              <Badge variant="success" label={inv.status} />
                            </HStack>
                            <Text type="supporting" color="secondary">
                              {inv.date} · {inv.plan}
                            </Text>
                          </VStack>
                          <HStack gap={3} vAlign="center">
                            <Text type="body" weight="semibold">
                              {inv.amount}
                            </Text>
                            <Button
                              label="Download PDF"
                              variant="secondary"
                              size="sm"
                            />
                          </HStack>
                        </HStack>
                      </Card>
                    ))}
                  </VStack>
                </VStack>
              </VStack>
            )}

            {activeNav === 'API' && (
              <VStack gap={6}>
                <Grid columns={{minWidth: 260}} gap={10}>
                  <VStack gap={1}>
                    <Heading level={3}>Create API token</Heading>
                    <Text type="supporting" color="secondary">
                      Tokens authenticate CLI deploys and agent requests.
                    </Text>
                  </VStack>
                  <VStack gap={4}>
                    <TextInput
                      label="Token name"
                      placeholder="e.g. MacBook deploy key"
                      value={newKeyName}
                      onChange={setNewKeyName}
                    />
                    <HStack>
                      <Button
                        label="Generate token"
                        variant="primary"
                        onClick={handleCreateKey}
                      />
                    </HStack>
                  </VStack>
                </Grid>

                <Divider />

                <VStack gap={4}>
                  <Heading level={3}>Active tokens</Heading>
                  <VStack gap={3}>
                    {apiKeys.map(item => (
                      <Card key={item.id} padding={4}>
                        <HStack hAlign="between" vAlign="center" wrap="wrap" gap={3}>
                          <VStack gap={0.5}>
                            <HStack gap={2} vAlign="center">
                              <Text type="body" weight="semibold">
                                {item.name}
                              </Text>
                              <Badge variant="info" label={item.token} />
                            </HStack>
                            <Text type="supporting" color="secondary">
                              Created {item.created} · Last used {item.lastUsed}
                            </Text>
                          </VStack>
                          <Button
                            label="Revoke"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setApiKeys(prev =>
                                prev.filter(k => k.id !== item.id),
                              )
                            }
                          />
                        </HStack>
                      </Card>
                    ))}
                  </VStack>
                </VStack>

                <Divider />

                <Grid columns={{minWidth: 260}} gap={10}>
                  <VStack gap={1}>
                    <Heading level={3}>Webhooks</Heading>
                    <Text type="supporting" color="secondary">
                      Receive POST payloads on deploy and token events.
                    </Text>
                  </VStack>
                  <VStack gap={4}>
                    <TextInput
                      label="Endpoint URL"
                      value={webhookUrl}
                      onChange={setWebhookUrl}
                    />
                    <Switch
                      label="Enable webhook deliveries"
                      description="Send signed JSON events with retry on 5xx responses."
                      value={webhookActive}
                      onChange={setWebhookActive}
                      labelPosition="start"
                      labelSpacing="spread"
                      width="100%"
                    />
                    <HStack>
                      <Button label="Save webhook" variant="primary" />
                    </HStack>
                  </VStack>
                </Grid>
              </VStack>
            )}
          </VStack>
        </LayoutContent>
      }
    />
  );
}
