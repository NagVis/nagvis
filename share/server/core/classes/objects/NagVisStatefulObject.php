<?php

/*****************************************************************************
 *
 * NagVisStatefulObject.php - Abstract class of a stateful object in NagVis
 *                  with all necessary information which belong to the object
 *                  handling in NagVis
 *
 * Copyright (c) 2004-2016 NagVis Project (Contact: info@nagvis.org)
 *
 * License:
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 2 as
 * published by the Free Software Foundation.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 675 Mass Ave, Cambridge, MA 02139, USA.
 *
 *****************************************************************************/

/**
 * @author	Lars Michelsen <lm@larsmichelsen.com>
 */
class NagVisStatefulObject extends NagVisObject
{
    // "Global" Configuration variables for all stateful objects
    /** @var array */
    protected $backend_id;

    /** @var string|null */
    protected $problem_msg = null;

    /** @var string */
    protected $iconset;
    protected $icon_size;

    /** @var bool */
    protected $recognize_services;

    /** @var string */
    protected $exclude_member_states;

    /** @var string */
    protected $exclude_members;
    protected $line_weather_colors;

    /** @var string */
    protected $gadget_url;
    protected $gadget_type;
    protected $gadget_scale;
    protected $gadget_opts;

    /** @var bool */
    protected $only_hard_states;
    protected $hover_childs_show;
    protected $hover_childs_sort;

    /** @var string */
    protected $hover_childs_order;

    /** @var int */
    protected $hover_childs_limit;
    protected $label_show;
    protected $label_text;
    protected $label_x;
    protected $label_y;
    protected $label_width;
    protected $label_background;
    protected $label_border;
    protected $label_style;
    protected $label_maxlen;

    protected $line_type;

    /** @var array|false Details about the icon image (cache) */
    protected $iconDetails;

    /** @var string|null */
    protected static $iconPath = null;

    /** @var string|null */
    protected static $iconPathLocal = null;

    /** @var string|null */
    protected static $langMemberStates = null;

    /** @var string|null */
    protected static $dateFormat = null;

    /** @var array|null */
    protected $state = null;
    protected $members;

    /** @var array */
    public $sum = [null, null, null, null, null];

    /** @var array|null */
    protected $aStateCounts = null;

    /**
     * Sets the state of the object
     *
     * @param array $arr
     * @return void
     */
    public function setState($arr)
    {
        $this->state = $arr;
    }

    /**
     * @param string $attr
     * @return mixed|null
     */
    public function getStateAttr($attr)
    {
        return val($this->state, $attr);
    }

    /**
     * Adds state counts of members to the object. Works incremental!
     *
     * @param array[] $arr
     * @return void
     */
    public function addStateCounts($arr)
    {
        if ($this->aStateCounts === null) {
            $this->aStateCounts = $arr;
        } else {
            // Add new state counts to current ones
            foreach ($arr as $state => $substates) {
                foreach ($substates as $substate => $num) {
                    $this->aStateCounts[$state][$substate] += $num;
                }
            }
        }
    }

    /**
     * Returns the display_name of an object, if available, otherwise
     * the alias of an object, if available, otherwise the name
     *
     * @return string|void
     */
    public function getDisplayName()
    {
        if (isset($this->state[DISPLAY_NAME]) && $this->state[DISPLAY_NAME] != '') {
            return $this->state[DISPLAY_NAME];
        }
        if (isset($this->state[ALIAS])) {
            return $this->state[ALIAS];
        }
        // TODO: should be a return I assume
        parent::getDisplayName();
    }

    /**
     * Adds new members to the object. It works incremental!
     *
     * @param array $arr
     * @return void
     */
    public function addMembers($arr)
    {
        $this->members = array_merge($this->members, $arr);
    }

    /**
     * Returns the number of member objects
     *
     * @return int
     */
    public function getNumMembers()
    {
        return count($this->members);
    }

    /**
     * Returns the member objects
     *
     * @return array
     */
    public function getMembers()
    {
        return $this->members;
    }

    /**
     * Simple check if the object has at least one member
     *
     * @return bool
     */
    public function hasMembers()
    {
        return isset($this->members[0]);
    }

    /**
     * This is a wrapper function. When not implemented by the specific
     * object it only calls the getMembers() function. It is useful to
     * exclude uninteresting objects on maps.
     *
     * @return array Array of child objects
     * @author  Lars Michelsen <lm@larsmichelsen.com>
     */
    public function getStateRelevantMembers()
    {
        return $this->getMembers();
    }

    /**
     * Method to get details about the used icon image.
     * This is mainly a wrapper arround getimagesize with caching code.
     *
     * @return array|false Attributes/Details about the image
     * @author  Lars Michelsen <lm@larsmichelsen.com>
     */
    public function getIconDetails()
    {
        if ($this->iconDetails == null) {
            $this->iconDetails = getimagesize(NagVisStatefulObject::$iconPath . $this->icon);
        }
        return $this->iconDetails;
    }

    /**
     * Get method for the in downtime option
     *
     * @return string|null
     */
    public function getSummaryInDowntime()
    {
        return $this->sum[DOWNTIME];
    }

    /**
     * Get method for the only hard states option
     *
     * @return bool True: Only hard states, False: Not only hard states
     * @author	Lars Michelsen <lm@larsmichelsen.com>
     */
    public function getOnlyHardStates()
    {
        return $this->only_hard_states;
    }

    /**
     * Get method for the recognize services option
     *
     * @return bool True: Recognize service states, False: Not recognize service states
     * @author	Lars Michelsen <lm@larsmichelsen.com>
     */
    public function getRecognizeServices()
    {
        return $this->recognize_services;
    }

    /**
     * Returns the array of all backend_ids
     *
     * @return array
     */
    public function getBackendIds()
    {
        return $this->backend_id;
    }

    /**
     * Get method for the summary state of this object and members/childs
     *
     * @return string|null Summary state
     * @author	Lars Michelsen <lm@larsmichelsen.com>
     */
    public function getSummaryState()
    {
        return $this->sum[STATE];
    }

    /**
     * @param bool $summary
     * @return bool
     */
    public function isStale($summary = false)
    {
        if ($summary) {
            return $this->sum[STALE] > cfg('global', 'staleness_threshold');
        } else {
            return val($this->state, STALE, 0) > cfg('global', 'staleness_threshold');
        }
    }

    /**
     * Returns the current sub-state of the object
     *
     * @param bool $summary
     * @return string
     */
    public function getSubState($summary = false)
    {
        if ($summary) {
            if ($this->sum[ACK] == 1) {
                return 'ack';
            } elseif ($this->sum[DOWNTIME] == 1) {
                return 'downtime';
            } elseif ($this->isStale($summary)) {
                return 'stale';
            }
        } elseif ($this->state[ACK] == 1) {
            return 'ack';
        } elseif ($this->state[DOWNTIME] == 1) {
            return 'downtime';
        } elseif ($this->isStale($summary)) {
            return 'stale';
        }
        return 'normal';
    }

    /**
     * Set the summary object
     *
     * @param string $s
     * @return void
     */
    public function setSummary($s)
    {
        $this->sum = $s;
    }

    /**
     * Set the summary state of the object
     *
     * @param string $s
     * @return void
     */
    public function setSummaryState($s)
    {
        $this->sum[STATE] = $s;
    }

    /**
     * Get method for the summary output of this object and members/childs
     *
     * @return string|null Summary output
     * @author	Lars Michelsen <lm@larsmichelsen.com>
     */
    public function getSummaryOutput()
    {
        return $this->sum[OUTPUT];
    }

    /**
     * Get method for the acknowledgement state of this object and members/childs
     *
     * @return bool True: Acknowledged, False: Not Acknowledged
     * @author	Lars Michelsen <lm@larsmichelsen.com>
     */
    public function getSummaryAcknowledgement()
    {
        return $this->sum[ACK];
    }

    /**
     * Get method for the duration of the current state
     *
     * @return string Time in the configured format
     * @author	Lars Michelsen <lm@larsmichelsen.com>
     */
    public function getStateDuration()
    {
        if (
            isset($this->state['last_state_change'])
            && $this->state['last_state_change'] != '0'
            && $this->state['last_state_change'] != ''
        ) {
            if (self::$dateFormat == '') {
                self::$dateFormat = cfg('global', 'dateformat');
            }

            return date(self::$dateFormat, ($_SERVER['REQUEST_TIME'] - $this->state['last_state_change']));
        } else {
            return 'N/A';
        }
    }

    /**
     * Returns state timestamp as human readable date
     *
     * @param string $attr
     * @return false|string
     */
    public function get_date($attr)
    {
        if (isset($this->state[$attr]) && $this->state[$attr] != '0' && $this->state[$attr] != '') {
            if (self::$dateFormat == '') {
                self::$dateFormat = cfg('global', 'dateformat');
            }
            return date(self::$dateFormat, intval($this->state[$attr]));
        } else {
            return 'N/A';
        }
    }

    /**
     * Get method for the type of the current state
     *
     * @return string Type of state (HARD/SOFT)
     * @author	Lars Michelsen <lm@larsmichelsen.com>
     */
    public function getStateType()
    {
        if (isset($this->state[STATE_TYPE]) && $this->state[STATE_TYPE] != '') {
            $stateTypes = [0 => 'SOFT', 1 => 'HARD'];
            return $stateTypes[$this->state[STATE_TYPE]];
        } else {
            return 'N/A';
        }
    }

    /**
     * @param bool $isCount
     * @return bool
     */
    public function hasExcludeFilters($isCount)
    {
        // When this is a count use both options exclude_members and
        // exclude_member_states
        if ($isCount) {
            return (isset($this->exclude_members) && $this->exclude_members !== '')
                || (isset($this->exclude_member_states) && $this->exclude_member_states !== '');
        } else {
            return isset($this->exclude_members) && $this->exclude_members !== '';
        }
    }

    /**
     * @param bool $isCount
     * @return string
     */
    public function getExcludeFilter($isCount)
    {
        // When this is a count use the exclude_member_states over the
        // exclude_members
        $key = $this->getExcludeFilterKey($isCount);
        if ($key == 'exclude_member_states') {
            return $this->exclude_member_states;
        }
        if ($key == 'exclude_members') {
            return $this->exclude_members;
        } else {
            return '';
        }
    }

    /**
     * @param bool $isCount
     * @return string
     */
    public function getExcludeFilterKey($isCount)
    {
        // When this is a count use the exclude_member_states over the
        // exclude_members
        if ($isCount && $this->exclude_member_states != '') {
            return 'exclude_member_states';
        } elseif ($this->exclude_members != '') {
            return 'exclude_members';
        } else {
            return '';
        }
    }

    /**
     * Gets the state information of the object
     *
     * @return array Object configuration
     * @author 	Lars Michelsen <lm@larsmichelsen.com>
     */
    public function getObjectStateInformations($bFetchChilds = true)
    {
        $arr = [];

        $arr['state'] = state_str(val($this->state, STATE));
        $arr['problem_has_been_acknowledged'] = val($this->state, ACK);
        $arr['in_downtime'] = val($this->state, DOWNTIME);
        $arr['stale'] = $this->isStale();
        $arr['output'] = $this->escapeStringForJson(val($this->state, OUTPUT, ''));

        $arr['summary_state'] = state_str(val($this->sum, STATE));
        $arr['summary_problem_has_been_acknowledged'] = val($this->sum, ACK);
        $arr['summary_in_downtime'] = val($this->sum, DOWNTIME);
        $arr['summary_stale'] = $this->isStale(true);
        $arr['summary_output'] = $this->escapeStringForJson(val($this->sum, OUTPUT, ''));

        // Macros which are only for services and hosts
        if ($this->type == 'host' || $this->type == 'service') {
            $arr['custom_variables'] = val($this->state, CUSTOM_VARS);

            // Add (Checkmk) tags as array of tags (when available)
            if (isset($arr['custom_variables']['TAGS'])) {
                $arr['tags'] = explode(' ', $arr['custom_variables']['TAGS']);
            } else {
                $arr['tags'] = [];
            }

            // Now, to be very user friendly, we now try to use the Checkmk WATO php-api to gather
            // titles and grouping information of the tags. These can, for example, be used in the hover
            // templates. This has been implemented to only work in OMD environments.
            $arr['taggroups'] = [];
            if ($arr['tags'] && isset($_SERVER['OMD_ROOT'])) {
                $path = $_SERVER['OMD_ROOT'] . '/var/check_mk/wato/php-api/hosttags.php';
                if (file_exists($path)) {
                    require_once($path);
                    $arr['taggroups'] = all_taggroup_choices($arr['tags']);
                }
            }

            $arr['downtime_author'] = val($this->state, DOWNTIME_AUTHOR);
            $arr['downtime_data'] = val($this->state, DOWNTIME_DATA);
            $arr['downtime_start'] = val($this->state, DOWNTIME_START);
            $arr['downtime_end'] = val($this->state, DOWNTIME_END);

            $arr['last_check'] = $this->get_date(LAST_CHECK);
            $arr['next_check'] = $this->get_date(NEXT_CHECK);
            $arr['state_type'] = $this->getStateType();
            $arr['current_check_attempt'] = val($this->state, CURRENT_ATTEMPT);
            $arr['max_check_attempts'] = val($this->state, MAX_CHECK_ATTEMPTS);
            $arr['last_state_change'] = $this->get_date(LAST_STATE_CHANGE);
            $arr['last_hard_state_change'] = $this->get_date(LAST_HARD_STATE_CHANGE);
            $arr['state_duration'] = $this->getStateDuration();
            $arr['perfdata'] = $this->escapeStringForJson(val($this->state, PERFDATA, ''));
        }

        // Enable/Disable fetching children.
        // When $bFetchChilds is false (initial map load), always emit members:[].
        // When $bFetchChilds is true (state refresh) but members were not loaded
        // (lazy loading), omit the key entirely so the client preserves its
        // cached member list rather than overwriting it with an empty array.
        if (!$bFetchChilds || !method_exists($this, 'getMembers')) {
            $arr['members'] = [];
        } else {
            $sortedMembers = $this->getSortedObjectMembers();
            if (!empty($sortedMembers)) {
                $arr['members'] = [];
                foreach ($sortedMembers as $OBJ) {
                    $arr['members'][] = $OBJ->fetchObjectAsChild();
                }
            }
        }

        $arr['num_members'] = $this->getNumMembers();

        return $arr;
    }

    /**
     * Parses the object in json format
     *
     * @return array the object
     * @author	Lars Michelsen <lm@larsmichelsen.com>
     */
    public function parseJson()
    {
        // Get the correct url
        $this->url = $this->getUrl();

        // When this is a gadget parse the url
        if ($this->view_type == 'gadget') {
            $this->parseGadgetUrl();
        }

        // Get all information of the object (configuration, state, ...)
        return parent::parseJson();
    }

    /**
     * Fetches the icon for the object depending on the summary state
     *
     * @return void
     * @throws NagVisException
     * @author    Lars Michelsen <lm@larsmichelsen.com>
     */
    public function fetchIcon()
    {
        // Set the paths of this iconset
        if (NagVisStatefulObject::$iconPath === null) {
            NagVisStatefulObject::$iconPath = path('sys', 'global', 'icons');
            NagVisStatefulObject::$iconPathLocal = path('sys', 'local', 'icons');
        }

        // Read the filetype of the iconset
        global $CORE;
        $fileType = $CORE->getIconsetFiletype($this->iconset);

        if ($this->sum[STATE] !== null) {
            $stateLow = strtolower(state_str($this->sum[STATE]));
            switch ($stateLow) {
                case 'unknown':
                case 'unreachable':
                case 'down':
                case 'critical':
                case 'warning':
                    if ($this->sum[ACK]) {
                        $icon = $this->iconset . '_' . $stateLow . '_ack.' . $fileType;
                    } elseif ($this->sum[DOWNTIME]) {
                        $icon = $this->iconset . '_' . $stateLow . '_dt.' . $fileType;
                    } elseif ($this->isStale(true)) {
                        $icon = $this->iconset . '_' . $stateLow . '_stale.' . $fileType;
                    } else {
                        $icon = $this->iconset . '_' . $stateLow . '.' . $fileType;
                    }
                    break;
                case 'up':
                case 'ok':
                    if ($this->sum[DOWNTIME]) {
                        $icon = $this->iconset . '_' . $stateLow . '_dt.' . $fileType;
                    } elseif ($this->isStale(true)) {
                        $icon = $this->iconset . '_' . $stateLow . '_stale.' . $fileType;
                    } else {
                        $icon = $this->iconset . '_' . $stateLow . '.' . $fileType;
                    }
                    break;
                case 'unchecked':
                case 'pending':
                    $icon = $this->iconset . '_' . $stateLow . '.' . $fileType;
                    break;
                default:
                    $icon = $this->iconset . '_error.' . $fileType;
                    break;
            }

            //Checks whether the needed file exists
            if (
                @file_exists(NagVisStatefulObject::$iconPath . $icon)
                || @file_exists(NagVisStatefulObject::$iconPathLocal . $icon)
            ) {
                $this->icon = $icon;
            } else {
                $this->icon = $this->iconset . '_error.' . $fileType;
            }
        } else {
            $this->icon = $this->iconset . '_error.' . $fileType;
        }
    }

    /**
     * Is used to build a state filter for the backend when fetching child
     * objects for the hover menu child list. If the childs should be sorted
     * by state it may be possible to limit the number of requested objects
     * dramatically when using the state filters.
     *
     * @return array
     */
    public function getChildFetchingStateFilters()
    {
        global $_MAINCFG;
        $stateCounts = [];
        $stateWeight = $_MAINCFG->getStateWeight();

        if ($this->aStateCounts !== null) {
            foreach ($this->aStateCounts as $sState => $aSubstates) {
                if (
                    isset($stateWeight[$sState]['normal']) && isset($aSubstates['normal']) && $aSubstates['normal'] !== 0
                ) {
                    $stateCounts[] = [
                        'name' => $sState,
                        'weight' => $stateWeight[$sState]['normal'],
                        'count' => $aSubstates['normal']
                    ];
                }
            }
        }
        NagVisObject::$sSortOrder = $this->hover_childs_order;
        usort($stateCounts, ["NagVisStatefulObject", "sortStateCountsByState"]);

        $objCount = 0;
        $stateFilter = [];
        foreach ($stateCounts as $aState) {
            $stateFilter[] = $aState['name'];
            if (($objCount += $aState['count']) >= $this->hover_childs_limit) {
                break;
            }
        }

        return $stateFilter;
    }

    /**
     * Sets output/state on backend problems
     *
     * @param string $s
     * @param string|null $backendId
     * @return void
     */
    public function setBackendProblem($s, $backendId = null)
    {
        if ($backendId === null) {
            $backendId = $this->backend_id[0];
        }
        $this->problem_msg = l('Problem (Backend: [BACKENDID]): [MSG]', ['BACKENDID' => $backendId, 'MSG' => $s]);
    }

    /**
     * Sets output/state on object handling problems
     *
     * @param string $s
     * @return void
     */
    public function setProblem($s)
    {
        $this->problem_msg = l('Problem: [MSG]', ['MSG' => $s]);
    }

    /**
     * @return bool
     */
    public function hasProblem()
    {
        return $this->problem_msg !== null;
    }

    # End public methods
    # #########################################################################

    /**
     * @param array $a1
     * @param array $a2
     * @return int
     */
    public static function sortStateCountsByState($a1, $a2)
    {
        if ($a1['weight'] == $a2['weight']) {
            return 0;
        } elseif ($a1['weight'] < $a2['weight']) {
            if (NagVisObject::$sSortOrder === 'asc') {
                return +1;
            } else {
                return -1;
            }
        } elseif (NagVisObject::$sSortOrder === 'asc') {
            return -1;
        } else {
            return +1;
        }
    }

    /**
     * Checks if the current count is below the hover childs limit
     *
     * @param int $i
     * @return bool
     * @author    Lars Michelsen <lm@larsmichelsen.com>
     */
    protected function belowHoverChildsLimit($i)
    {
        return (
            ($this->hover_childs_limit >= 0 && $i <= $this->hover_childs_limit)
            || $this->hover_childs_limit == -1
        );
    }

    /**
     * Escapes special chars in a string for putting it to a json string
     *
     * @param string $s
     * @return string
     * @author Lars Michelsen <lm@larsmichelsen.com>
     */
    protected function escapeStringForJson($s)
    {
        if (is_null($s)) {
            return '';
        }
        return strtr($s, [
            "\r" => '<br />',
            "\n" => '<br />',
            '"' => '&quot;',
            '\'' => '&#145;',
            '$' => '&#36;'
        ]);
    }

    /**
     * Returns the ESCAPE_PLUGIN_OUTPUT custom variable (set by the Checkmk
     * ruleset "Escape HTML in service output") as custom variables array
     *
     * @return array
     */
    private function getEscapePluginOutputVar()
    {
        $vars = val($this->state, CUSTOM_VARS);
        if (is_array($vars) && isset($vars['ESCAPE_PLUGIN_OUTPUT'])) {
            return ['ESCAPE_PLUGIN_OUTPUT' => $vars['ESCAPE_PLUGIN_OUTPUT']];
        }
        return [];
    }

    /**
     * Is called when an object should only be displayed as child
     * e.g. in hover menus. There are much less macros needed for this.
     *
     * @return array
     */
    public function fetchObjectAsChild()
    {
        return [
            'type' => $this->getType(),
            'name' => $this->getName(),
            'display_name' => $this->escapeStringForJson($this->getDisplayName()),
            'summary_state' => state_str($this->sum[STATE]),
            'summary_in_downtime' => $this->sum[DOWNTIME],
            'summary_problem_has_been_acknowledged' => $this->sum[ACK],
            'summary_stale' => $this->isStale(true),
            'summary_output' => $this->escapeStringForJson($this->sum[OUTPUT]),
            // Only the custom variable which decides about HTML in the output
            'custom_variables' => $this->getEscapePluginOutputVar(),
        ];
    }

    /**
     * Sets the path of gadget_url. The method adds htmlgadgets path when relative
     * path or will remove [] when full url given
     *
     * @return void
     */
    protected function parseGadgetUrl()
    {
        if (preg_match('/^\[(.*)\]$/', $this->gadget_url, $match) > 0) {
            $this->gadget_url = $match[1];
        } else {
            $this->gadget_url = path('html', 'global', 'gadgets', $this->gadget_url);
        }
    }

    /**
     * Fetches the summary state from the member state counts
     *
     * @return void
     * @throws NagVisException
     * @author    Lars Michelsen <lm@larsmichelsen.com>
     */
    protected function fetchSummaryStateFromCounts()
    {
        global $_MAINCFG;
        $stateWeight = $_MAINCFG->getStateWeight();

        // Fetch the current state to start with
        if ($this->sum[STATE] == null) {
            $currWeight = null;
        } elseif (isset($stateWeight[$this->sum[STATE]])) {
            $currWeight = $stateWeight[$this->sum[STATE]][$this->getSubState(SUMMARY_STATE)];
        } else {
            throw new NagVisException(
                l(
                    'Invalid state+substate ([STATE], [SUBSTATE]) found while loading the current summary state of an object of type [TYPE].',
                    [
                        'STATE' => $this->sum[STATE],
                        'SUBSTATE' => $this->getSubState(SUMMARY_STATE),
                        'TYPE' => $this->getType()
                    ]
                )
            );
        }

        // Loop all major states
        $iSumCount = 0;
        if ($this->aStateCounts !== null) {
            foreach ($this->aStateCounts as $sState => $aSubstates) {
                // Loop all substates (normal,ack,downtime,...)
                foreach ($aSubstates as $sSubState => $iCount) {
                    if ($iCount === 0) {
                        continue;
                    }

                    // Count all child objects
                    $iSumCount += $iCount;

                    // Get weight
                    if (isset($stateWeight[$sState][$sSubState])) {
                        $weight = $stateWeight[$sState][$sSubState];

                        // No "current state" yet
                        // The new state is worse than the current state
                        if ($currWeight === null || $currWeight < $weight) {
                            // Set the new weight for next compare
                            $currWeight = $weight;

                            // Modify the summary information

                            $this->sum[STATE] = $sState;

                            if ($sSubState == 'ack') {
                                $this->sum[ACK] = 1;
                            } else {
                                $this->sum[ACK] = 0;
                            }

                            if ($sSubState == 'downtime') {
                                $this->sum[DOWNTIME] = 1;
                            } else {
                                $this->sum[DOWNTIME] = 0;
                            }

                            if ($sSubState == 'stale') {
                                $this->sum[STALE] = 1;
                            } else {
                                $this->sum[STALE] = 0;
                            }
                        }
                    } else {
                        throw new NagVisException(
                            l(
                                'Invalid state+substate ([STATE], [SUBSTATE]) found on state comparision in an object of type [TYPE] named [NAME].',
                                [
                                    'STATE' => $sState,
                                    'SUBSTATE' => $sSubState,
                                    'TYPE' => $this->getType(),
                                    'NAME' => $this->getName()
                                ]
                            )
                        );
                    }
                }
            }
        }

        // Fallback for objects without state and without members
        if ($this->sum[STATE] == null && $iSumCount == 0) {
            $this->sum[STATE] = ERROR;
        }
    }

    /**
     * Merges the summary output from objects and all child objects together
     *
     * @param array $arrStates
     * @param string $objLabel
     * @param bool $finish
     * @param bool $continue
     * @return void
     */
    protected function mergeSummaryOutput($arrStates, $objLabel, $finish = true, $continue = false)
    {
        if (NagVisStatefulObject::$langMemberStates === null) {
            NagVisStatefulObject::$langMemberStates = l('Contains');
        }

        if ($this->sum[OUTPUT] === null) {
            $this->sum[OUTPUT] = '';
        }

        if (!$continue) {
            $this->sum[OUTPUT] .= NagVisStatefulObject::$langMemberStates . ' ';
        }

        foreach ($arrStates as $state => $num) {
            if ($num > 0) {
                $this->sum[OUTPUT] .= $num . ' ' . state_str($state) . ', ';
            }
        }

        // If some has been added remove last comma, else add a simple 0
        if (str_ends_with($this->sum[OUTPUT], ', ')) {
            $this->sum[OUTPUT] = rtrim($this->sum[OUTPUT], ', ');
        } else {
            $this->sum[OUTPUT] .= '0 ';
        }

        $this->sum[OUTPUT] .= ' ' . $objLabel;
        if ($finish) {
            $this->sum[OUTPUT] .= '.';
        }
    }

    /**
     * Loops all member objects to calculate the summary state
     *
     * @param NagVisStatefulObject[]|null $objects
     * @return void
     */
    protected function calcSummaryState($objects = null)
    {
        global $_MAINCFG;
        $stateWeight = $_MAINCFG->getStateWeight();

        // Initialize empty or with current object state
        $currentStateWeight = null;
        if ($this->sum[STATE] != null) {
            $currentStateWeight = $stateWeight[$this->sum[STATE]][$this->getSubState(SUMMARY_STATE)];
        }

        if ($objects === null) {
            $objects = $this->members;
        }

        // Loop all object to gather the worst state and set it as summary
        // state of the current object
        foreach ($objects as $OBJ) {
            if ($this->getType() == 'map' && $OBJ->getType() == 'map' && $this instanceof NagVisMapObj) {
                if ($this->MAPCFG->getValue(0, 'ignore_linked_maps_summary_state') != 0) {
                    continue;
                }
            }

            $objSummaryState = $OBJ->sum[STATE];
            $objAck = $OBJ->sum[ACK];
            $objDowntime = $OBJ->sum[DOWNTIME];
            $objStale = $OBJ->sum[STALE];

            if (isset($stateWeight[$objSummaryState])) {
                // Gather the object summary state type
                $objType = 'normal';
                if ($objAck == 1 && isset($stateWeight[$objSummaryState]['ack'])) {
                    $objType = 'ack';
                } elseif ($objDowntime == 1 && isset($stateWeight[$objSummaryState]['downtime'])) {
                    $objType = 'downtime';
                } elseif ($objStale == 1 && isset($stateWeight[$objSummaryState]['stale'])) {
                    $objType = 'stale';
                }

                if (
                    isset($stateWeight[$objSummaryState][$objType])
                    && (
                        $currentStateWeight === null
                        || $stateWeight[$objSummaryState][$objType] >= $currentStateWeight
                    )
                ) {
                    $this->sum[STATE] = $objSummaryState;
                    $this->sum[ACK] = $objAck;
                    $this->sum[DOWNTIME] = $objDowntime;
                    $this->sum[STALE] = $objStale;
                    $currentStateWeight = $stateWeight[$objSummaryState][$objType];
                }
            }
        }
    }

    /**
     * @param bool $bFetchChilds
     * @return array
     */
    public function getObjectInformation($bFetchChilds = true)
    {
        // When the childs don't need to be fetched this object is a child
        // itselfs. So much less information are needed. Progress them here
        // If someone wants more information in hover menu children, this is
        // the place to change.
        if (!$bFetchChilds) {
            return $this->fetchObjectAsChild();
        }

        $arr = parent::getObjectInformation();

        if ($this->type == 'host' || $this->type == 'service') {
            $obj_attrs = [
                'alias' => ALIAS,
                'display_name' => DISPLAY_NAME,
                'address' => ADDRESS,
                'notes' => NOTES,
                'check_command' => CHECK_COMMAND,
            ];
            foreach ($obj_attrs as $attr => $state_key) {
                if (isset($this->state[$state_key]) && $this->state[$state_key] != '') {
                    $arr[$attr] = $this->state[$state_key];
                } else {
                    $arr[$attr] = '';
                }
            }
        } elseif (
            $this->type == 'map'
            || $this->type == 'servicegroup'
            || $this->type == 'hostgroup'
            || $this->type == 'aggregation'
        ) {
            if (isset($this->state[ALIAS])) {
                $arr['alias'] = $this->state[ALIAS];
            } else {
                $arr['alias'] = '';
            }
        }

        // Add the custom htmlcgi path for the object
        $i = 0;
        foreach ($this->backend_id as $backend_id) {
            if ($i == 0) {
                $arr['htmlcgi'] = cfg('backend_' . $backend_id, 'htmlcgi');
                $arr['custom_1'] = cfg('backend_' . $backend_id, 'custom_1');
                $arr['custom_2'] = cfg('backend_' . $backend_id, 'custom_2');
                $arr['custom_3'] = cfg('backend_' . $backend_id, 'custom_3');
            } else {
                $arr['htmlcgi_' . $i] = cfg('backend_' . $backend_id, 'htmlcgi');
                $arr['custom_1_' . $i] = cfg('backend_' . $backend_id, 'custom_1');
                $arr['custom_2_' . $i] = cfg('backend_' . $backend_id, 'custom_2');
                $arr['custom_3_' . $i] = cfg('backend_' . $backend_id, 'custom_3');
            }
            $i++;
        }

        // Little hack: Overwrite the options with correct state information
        $arr = array_merge($arr, $this->getObjectStateInformations(false));

        $num_members = $this->getNumMembers();
        if ($num_members !== null) {
            $arr['num_members'] = $num_members;
        }

        // If there are some members fetch the information for them
        if (isset($arr['num_members']) && $arr['num_members'] > 0) {
            $members = [];
            foreach ($this->getSortedObjectMembers() as $OBJ) {
                $members[] = $OBJ->fetchObjectAsChild();
            }
            $arr['members'] = $members;
        }

        return $arr;
    }

    /**
     * Gets an array of member objects
     *
     * @return array
     */
    public function getSortedObjectMembers()
    {
        $arr = [];

        $aTmpMembers = $this->getStateRelevantMembers();

        // Set the sort order
        self::$sSortOrder = $this->hover_childs_order;

        // Sort the array of child objects by the sort option
        switch ($this->hover_childs_sort) {
            case 's':
                // Order by State
                usort($aTmpMembers, ["NagVisObject", "sortObjectsByState"]);
                break;
            case 'k':
                // Keep original order (as provided by backend)
                break;
            case 'a':
            default:
                // Order alhpabetical
                usort($aTmpMembers, ["NagVisObject", "sortObjectsAlphabetical"]);
                break;
        }

        // Count only once, not in loop header
        $iNumObjects = count($aTmpMembers);

        // Loop all child object until all looped or the child limit is reached
        for ($i = 0; $this->belowHoverChildsLimit($i) && $i < $iNumObjects; $i++) {
            $arr[] = $aTmpMembers[$i];
        }

        return $arr;
    }
}
